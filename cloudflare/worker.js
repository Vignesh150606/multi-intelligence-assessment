import { gradeSet, readSets, saveSet, withSpatialScores } from '../backend/spatialScores.js';
import papers from './science-papers.json';

const cookieName = '__Host-mi-demo';
const assessmentTypes = ['Spatial', 'Linguistic', 'Musical'];
const stopWords = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of', 'and', 'or', 'it', 'this', 'that']);

function json(value, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

function guestId(request) {
  return request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-mi-demo=([a-f0-9-]{36})(?:;|$)/)?.[1];
}

function cookie(value, age) {
  return `${cookieName}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
}

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > 65536) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    const data = JSON.parse(text + decoder.decode());
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function keywords(text) {
  return new Set((text.toLowerCase().match(/[\p{L}\p{M}\p{N}_]+/gu) ?? []).filter(word => !stopWords.has(word)));
}

function grade(question, answer) {
  if (question.type === 'mcq') return answer === question.correctAnswer ? question.marks : 0;
  if (!answer.trim()) return 0;
  const expected = keywords(question.correctAnswer);
  const submitted = keywords(answer);
  const matches = [...expected].filter(word => submitted.has(word)).length;
  const ratio = expected.size ? matches / expected.size : 0.5;
  return Math.round(ratio * question.marks * 10) / 10;
}

async function handleApi(request, db, url) {
  const { pathname, origin } = url;
  const method = request.method;
  const guest = guestId(request);
  if (method !== 'GET' && request.headers.has('Origin') && request.headers.get('Origin') !== origin) {
    return json({ error: 'Invalid request origin.' }, 403);
  }
  if (pathname === '/api/demo/session' && method === 'POST') {
    return json({ id: 'demo', username: 'Demo student' }, 200, {
      'Set-Cookie': cookie(guest ?? crypto.randomUUID(), 172800),
    });
  }
  if (pathname === '/api/demo/session' && method === 'DELETE') {
    return json({}, 200, { 'Set-Cookie': cookie('', 0) });
  }
  if (!guest) return json({ error: 'Open a demo session first.' }, 401);

  if (pathname === '/api/assessments/demo' && method === 'GET') {
    const { results } = await db.prepare(`SELECT type, score, 1 AS is_completed,
      (SELECT question_id FROM assessment_answers WHERE assessment_id = a.id LIMIT 1) AS prior_question
      FROM assessments a WHERE guest = ? ORDER BY id`).bind(guest).all();
    const sets = await db.prepare(readSets).bind(guest).all();
    return json(withSpatialScores(results, sets.results));
  }
  if (pathname === '/api/spatial' && method === 'POST') {
    const body = await readBody(request);
    const score = gradeSet(body);
    if (score === null) return json({ error: 'Invalid spatial set' }, 400);
    await db.prepare(saveSet).bind(guest, body.setId, score, JSON.stringify(body.answers)).run();
    return json({ score });
  }
  if (pathname === '/api/assessments' && method === 'POST') {
    const { type, score } = await readBody(request) ?? {};
    if (!assessmentTypes.includes(type) || !Number.isInteger(score) || score < 0 || score > 100) {
      return json({ error: 'Invalid assessment.' }, 400);
    }
    const [saved] = await db.batch([
      db.prepare(`INSERT INTO assessments (guest, type, score) VALUES (?, ?, ?)
        ON CONFLICT (guest, type) DO UPDATE SET score = excluded.score RETURNING id`).bind(guest, type, score),
      db.prepare(`DELETE FROM assessment_answers WHERE assessment_id = (
        SELECT id FROM assessments WHERE guest = ? AND type = ?)`).bind(guest, type),
    ]);
    return json({ id: saved.results[0].id }, 201);
  }
  if (pathname === '/api/answers' && method === 'POST') {
    const { assessmentId, questionId, selectedOption, isCorrect } = await readBody(request) ?? {};
    if (!Number.isSafeInteger(assessmentId) || typeof questionId !== 'string' || questionId.length > 60 ||
        !Number.isInteger(selectedOption) || selectedOption < 0 || selectedOption > 3 || typeof isCorrect !== 'boolean') {
      return json({ error: 'Invalid assessment answer.' }, 400);
    }
    const saved = await db.prepare(`INSERT INTO assessment_answers
      SELECT id, ?, ?, ? FROM assessments WHERE id = ? AND guest = ?
      ON CONFLICT (assessment_id, question_id) DO UPDATE SET
        selected_option = excluded.selected_option, is_correct = excluded.is_correct`)
      .bind(questionId, selectedOption, Number(isCorrect), assessmentId, guest).run();
    return saved.meta.changes ? json({}, 201) : json({ error: 'Assessment unavailable.' }, 404);
  }

  if (pathname === '/api/sessions' && method === 'POST') {
    const { language, topicKey, subtopicKey } = await readBody(request) ?? {};
    if (![language, topicKey, subtopicKey].every(key => typeof key === 'string' && !key.includes('/')) ||
        !Object.hasOwn(papers, `${language}/${topicKey}/${subtopicKey}`)) {
      return json({ error: 'Choose an available demo lesson.' }, 400);
    }
    const session = await db.prepare('INSERT INTO lessons (guest, language, section) VALUES (?, ?, ?) RETURNING id')
      .bind(guest, language, `${topicKey}/${subtopicKey}`).first();
    return json(session, 201);
  }

  const sessionRoute = pathname.match(/^\/api\/sessions\/(?:by-id\/(\d+)|(\d+)\/(questions|attempts))$/);
  if (!sessionRoute) return json({ error: 'Endpoint unavailable.' }, 404);
  const [, detailsId, actionId, action] = sessionRoute;
  const lesson = await db.prepare('SELECT id, language, section FROM lessons WHERE id = ? AND guest = ?')
    .bind(detailsId ?? actionId, guest).first();
  if (!lesson) return json({ error: 'Learning session unavailable.' }, 404);
  const selected = papers[`${lesson.language}/${lesson.section}`];
  if (!selected) return json({ error: 'Please choose a section again.' }, 404);
  const paper = selected.questions;

  async function savedResult() {
    const row = await db.prepare('SELECT id, answers, marks_obtained FROM exam_attempts WHERE lesson_id = ?')
      .bind(lesson.id).first();
    if (!row) return null;
    const responses = JSON.parse(row.answers);
    const review = paper.map((question, i) => ({
      text: question.text, type: question.type, marks: question.marks,
      answer: question.options ? question.options[responses[i]] ?? '' : responses[i],
      earned: grade(question, responses[i]),
    }));
    return { attemptId: row.id, marksObtained: row.marks_obtained, totalMarks: 25, review };
  }

  if (detailsId && method === 'GET') {
    const [topic_key, subtopic_key] = lesson.section.split('/');
    return json({ id: lesson.id, language: lesson.language, topic: selected.title, topic_key, subtopic_key, result: await savedResult() });
  }
  if (action === 'questions' && method === 'GET') {
    return json(paper.map(({ type, text, options, marks }, index) => ({ id: index + 1, type, text, options, marks })));
  }
  if (action === 'attempts' && method === 'POST') {
    const { answers } = await readBody(request) ?? {};
    if (!answers || typeof answers !== 'object' || Array.isArray(answers) || Object.keys(answers).some(key =>
      !/^[0-8]$/.test(key) || typeof answers[key] !== 'string' || answers[key].length > 4000 ||
      (paper[key].type === 'mcq' && !/^[0-3]?$/.test(answers[key])))) {
      return json({ error: 'Invalid Test A submission.' }, 400);
    }
    const responses = paper.map((_, index) => answers[index] ?? '');
    const marks = paper.reduce((total, question, index) => total + grade(question, responses[index]), 0);
    await db.prepare(`INSERT INTO exam_attempts (lesson_id, answers, marks_obtained)
      VALUES (?, ?, ?) ON CONFLICT (lesson_id) DO NOTHING`).bind(lesson.id, JSON.stringify(responses), Math.round(marks * 10) / 10).run();
    return json(await savedResult());
  }
  return json({ error: 'Method unavailable.' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    try {
      return await handleApi(request, env.DB, url);
    } catch (error) {
      console.error('Demo API request failed', error.message);
      return json({ error: 'The demo could not complete the request.' }, 500);
    }
  },
};
