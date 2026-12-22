// Run after npm run build:cloudflare. Test the built Worker with an in-memory database.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../.cloudflare/output/v1/workers/default/bundle/index.js';

const db = new DatabaseSync(':memory:');
for (const file of readdirSync('cloudflare/migrations').sort()) {
  db.exec(readFileSync('cloudflare/migrations/' + file, 'utf8'));
}
const DB = {
  batch: statements => statements.map(s=>s.run()),
  prepare(sql) {
    const statement = db.prepare(sql);
    return { bind: (...args) => ({
      first: () => statement.get(...args),
      run: () => statement.run(...args),
    }) };
  },
};
async function call(path, data, status = 200) {
  const request = new Request('https://example.com/api/sessions' + path, {
    headers: { Cookie: '__Host-mi-demo=12345678-1234-1234-1234-123456789abc' },
    method: data ? 'POST' : 'GET',
    body: JSON.stringify(data),
  });
  const result = await worker.fetch(request, { DB });
  assert.equal(result.status, status);
  return result.json();
}
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const root = '.cloudflare/output/v1/workers/default/assets/curriculum/science/';
const papers = read('cloudflare/science-papers.json');
const chapters = read(root + 'index.json').topics;
assert.equal(chapters.length, 20);
let count = 0;
for (const { key: topicKey } of chapters) {
  for (const language of ['English', 'Tamil']) {
    const lessons = read(root + topicKey + '-' + language + '.json');
    assert.ok(Object.keys(lessons).length);
    for (const [subtopicKey, notes] of Object.entries(lessons)) {
      assert.ok(notes.brief_points.length && notes.explanation_paragraphs.length);
      assert.ok(!JSON.stringify(notes).includes('correctAnswer'));
      const { id } = await call('', { topicKey, language, subtopicKey }, 201);
      const lesson = await call('/by-id/' + id);
      assert.equal(lesson.topic, notes.title);
      const questions = await call('/' + id + '/questions');
      const key = papers[[language, topicKey, subtopicKey].join('/')].A;
      const finalKey = papers[[language, topicKey, subtopicKey].join('/')].B;
      assert.equal(questions.length, 9);
      assert.deepEqual(questions.map(q => q.text), key.map(q => q.text));
      assert.ok(questions.every(q => !('correctAnswer' in q)));
      // Supply every rubric keyword once, even for lessons longer than the answer box.
      const answers = Object.fromEntries(key.map((q, i) => [i, q.type === 'mcq'
        ? q.correctAnswer : [...new Set(q.correctAnswer.match(/[\p{L}\p{M}\p{N}_]+/gu))].join(' ')]));
      const result = await call('/' + id + '/attempts', { answers });
      assert.equal(result.totalMarks, 25);
      assert.equal(result.marksObtained, 25);
      assert.deepEqual(result.sections, {mcq:5,descriptive:20});
      assert.equal(result.review.length, 0);
      assert.equal((await call('/' + id + '/compare')).baseline.review.length, 0);
      assert.deepEqual((await call('/by-id/' + id)).result, result);
      await call('/' + id + '/questions?phase=final', undefined, 403);
      await call('/' + id + '/study', {mode:'Musical'});
      const finalQuestions = await call('/' + id + '/questions?phase=final');
      assert.deepEqual(finalQuestions.map(q => q.text), finalKey.map(q => q.text));
      assert.ok(finalQuestions.every((q, i) => !('correctAnswer' in q) && q.text !== questions[i].text));
      const final = await call('/' + id + '/attempts?phase=final', {answers:{}});
      assert.equal(final.marksObtained, 0);
      const comparison = await call('/' + id + '/compare');
      assert.equal(comparison.baseline.marksObtained, 25);
      assert.equal(comparison.baseline.review.length, 9);
      assert.equal(final.review.length, 9);
      assert.deepEqual(comparison.final, final);
      assert.deepEqual(await call('/' + id + '/attempts', { answers: {} }), comparison.baseline);
      count++;
    }
  }
}
await call('', { topicKey: 't1_ch7', language: 'English', subtopicKey: '6.3.2' }, 400);
assert.equal(count, Object.keys(papers).length);
console.log(count, 'lesson selections, papers and submissions passed.');
db.close();
