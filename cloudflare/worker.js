import { signIn } from './accounts.js';
import { generate, evaluate, videos } from './services.js';
import { gradeSet, readSets, saveSet, withSpatialScores } from '../backend/spatialScores.js';
import papers from './science-papers.json';

const cookieName = '__Host-mi-demo';
const assessmentTypes = ['Spatial', 'Linguistic', 'Musical'];
const stopWords = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of', 'and', 'or', 'it', 'this', 'that', 'as', 'by', 'for', 'from', 'its', 'into', 'with', 'which', 'when', 'such', 'one', 'can', 'has', 'have', 'be', 'than', 'used', 'called', 'what', 'where', 'who', 'without', 'எ', 'கா', 'ஒரு', 'உள்ள', 'என']);

function json(value, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

function guestId(request) {
  return request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-mi-demo=(s?[a-f0-9-]{36})(?:;|$)/)?.[1];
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
  // Repeating the question earns nothing, and word endings may differ from the reference.
  const asked = keywords(question.text);
  const expected = [...keywords(question.correctAnswer)].filter(word => !asked.has(word));
  const submitted = [...keywords(answer)];
  const matches = expected.filter(word => {
    const stem = word.slice(0, Math.max(4, Math.ceil(word.length * 0.6)));
    return submitted.some(given => given === word || (word.length > 4 && given.startsWith(stem)));
  }).length;
  // A clear answer rarely uses every reference word, so 60 percent earns full marks.
  const ratio = expected.length ? Math.min(1, matches / expected.length / 0.6) : 0.5;
  return Math.round(ratio * question.marks * 10) / 10;
}

async function handleApi(request, db, url, env) {
  const { pathname, origin } = url;
  const method = request.method;
  const token = guestId(request);
  const student = token?.startsWith('s');
  const guest = student ? (await db.prepare('SELECT student FROM student_sessions WHERE token=? AND expires>?')
    .bind(token, Date.now()).first())?.student : token;
  if (method !== 'GET' && request.headers.has('Origin') && request.headers.get('Origin') !== origin) {
    return json({ error: 'Invalid request origin.' }, 403);
  }
  if (method === 'POST' && ['/api/auth/login','/api/auth/register'].includes(pathname)) {
    return signIn(db, await readBody(request), pathname.endsWith('register'), cookie, json);
  }
  if (pathname === '/api/demo/session' && method === 'POST') {
    return json({ id: 'demo', username: 'Demo student' }, 200, {
      'Set-Cookie': cookie(student ? crypto.randomUUID() : guest ?? crypto.randomUUID(), 172800),
    });
  }
  if (pathname === '/api/demo/session' && method === 'DELETE') {
    if (student) await db.prepare('DELETE FROM student_sessions WHERE token=?').bind(token).run();
    return json({}, 200, { 'Set-Cookie': cookie('', 0) });
  }
  if (!guest) return json({ error: 'Open a demo session first.' }, 401);

  if (['/api/assessments/demo','/api/assessments/student'].includes(pathname) && method === 'GET') {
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

  if (pathname === '/api/features') return json({gemini:!!env.GEMINI_API_KEY,youtube:!!env.YOUTUBE_API_KEY});
  if (pathname === '/api/history' && method === 'GET') {
    const {results} = await db.prepare(`SELECT l.id,l.language,l.section,p.preference,p.mode,p.created,
      a.marks_obtained AS baseline,b.marks_obtained AS final FROM lessons l
      LEFT JOIN study_paths p ON p.lesson_id=l.id LEFT JOIN exam_attempts a ON a.lesson_id=l.id
      LEFT JOIN final_attempts b ON b.lesson_id=l.id WHERE l.guest=? ORDER BY l.id DESC LIMIT 100`).bind(guest).all();
    return json(results.map(row => ({...row,topic:papers[row.language+'/'+row.section]?.title})));
  }
  if (pathname === '/api/sessions' && method === 'POST') {
    const { language, topicKey, subtopicKey, dominantIntelligence, useAI } = await readBody(request) ?? {};
    if (![language, topicKey, subtopicKey].every(key => typeof key === 'string' && !key.includes('/')) ||
        !Object.hasOwn(papers, `${language}/${topicKey}/${subtopicKey}`)) {
      return json({ error: 'Choose an available demo lesson.' }, 400);
    }
    if (student) {
      const rows = await db.prepare('SELECT type,score FROM assessments WHERE guest=?').bind(guest).all();
      const sets = await db.prepare(readSets).bind(guest).all();
      const scores = withSpatialScores(rows.results, sets.results);
      if (!assessmentTypes.every(type => scores.some(row => row.type===type))) return json({error:'Complete all three assessments first.'},403);
    }
    const selected = papers[language+'/'+topicKey+'/'+subtopicKey];
    const preference = assessmentTypes.includes(dominantIntelligence) ? dominantIntelligence : 'Linguistic';
    let tests = {A:selected.A,B:selected.B};
    if (useAI) {
      if (!env.GEMINI_API_KEY) return json({error:'Gemini API key needed. Choose the standard paper.'},400);
      try { tests = {...await generate(env, selected, language),ai:true}; }
      catch { return json({error:'AI generation unavailable. Choose the standard paper.'},503); }
    }
    const session = await db.prepare('INSERT INTO lessons (guest, language, section) VALUES (?, ?, ?) RETURNING id')
      .bind(guest, language, `${topicKey}/${subtopicKey}`).first();
    await db.prepare('INSERT INTO study_paths (lesson_id, preference, paper) VALUES (?,?,?)')
      .bind(session.id,preference,JSON.stringify(tests)).run();
    return json(session, 201);
  }

  const sessionRoute = pathname.match(/^\/api\/sessions\/(?:by-id\/(\d+)|(\d+)\/(questions|attempts|study|videos|compare))$/);
  if (!sessionRoute) return json({ error: 'Endpoint unavailable.' }, 404);
  const [, detailsId, actionId, action] = sessionRoute;
  const lesson = await db.prepare('SELECT id, language, section FROM lessons WHERE id = ? AND guest = ?')
    .bind(detailsId ?? actionId, guest).first();
  if (!lesson) return json({ error: 'Learning session unavailable.' }, 404);
  const selected = papers[`${lesson.language}/${lesson.section}`];
  if (!selected) return json({ error: 'Please choose a section again.' }, 404);
  const path = await db.prepare('SELECT preference,paper,mode FROM study_paths WHERE lesson_id=?').bind(lesson.id).first();
  const tests = path ? JSON.parse(path.paper) : {A:selected.A,B:selected.B};
  const final = url.searchParams.get('phase') === 'final';
  const table = final ? 'final_attempts' : 'exam_attempts';
  const paper = final ? tests.B : tests.A;
  if (final && !path?.mode) return json({error:'Complete a study activity before Test B.'},403);
  if (action === 'videos') return json(await videos(env,selected.title,lesson.language));
  if (action === 'study' && method==='POST') {
    const {mode} = await readBody(request) ?? {};
    if (!assessmentTypes.includes(mode)) return json({error:'Choose a study activity.'},400);
    if (!await db.prepare('SELECT id FROM exam_attempts WHERE lesson_id=?').bind(lesson.id).first()) return json({error:'Take Test A first.'},403);
    await db.prepare(`INSERT INTO study_paths (lesson_id,preference,paper,mode) VALUES(?,?,?,?)
      ON CONFLICT(lesson_id) DO UPDATE SET mode=excluded.mode WHERE NOT EXISTS(SELECT 1 FROM final_attempts WHERE lesson_id=?)`)
      .bind(lesson.id,path?.preference ?? mode,JSON.stringify(tests),mode,lesson.id).run();
    return json({ok:true});
  }

  async function savedResult(source = table) {
    const row = await db.prepare(`SELECT rowid AS id, answers, marks_obtained FROM ${source} WHERE lesson_id = ?`)
      .bind(lesson.id).first();
    if (!row) return null;
    const result = {attemptId:row.id,marksObtained:row.marks_obtained,totalMarks:25,review:[]};
    const stored = await db.prepare('SELECT review FROM marking WHERE lesson_id=? AND phase=?').bind(lesson.id,source).first();
    // Attempts from before marking was stored keep their total only.
    if (!stored) return result;
    const review = JSON.parse(stored.review);
    const sum = type => Math.round(review.filter(q => q.type===type).reduce((total,q) => total+q.earned,0)*10)/10;
    result.sections = {mcq:sum('mcq'),descriptive:sum('descriptive')};
    result.ai = review.some(q => q.ai);
    // Test B asks about the same ideas, so Test A answers stay closed until it is submitted.
    const open = source==='final_attempts' || await db.prepare('SELECT 1 FROM final_attempts WHERE lesson_id=?').bind(lesson.id).first();
    return open ? {...result,review} : result;
  }

  if (action==='compare') return json({baseline:await savedResult('exam_attempts'),final:await savedResult('final_attempts'),mode:path?.mode,topic:selected.title,language:lesson.language});
  if (detailsId && method === 'GET') {
    const [topic_key, subtopic_key] = lesson.section.split('/');
    return json({ id: lesson.id, language: lesson.language, topic: selected.title, preference:path?.preference, mode:path?.mode, topic_key, subtopic_key, result: await savedResult() });
  }
  if (action === 'questions' && method === 'GET') {
    return json(paper.map(({ type, text, options, marks }, index) => ({ id: index + 1, type, text, options, marks })));
  }
  if (action === 'attempts' && method === 'POST') {
    const { answers } = await readBody(request) ?? {};
    if (!answers || typeof answers !== 'object' || Array.isArray(answers) || Object.keys(answers).some(key =>
      !/^[0-8]$/.test(key) || typeof answers[key] !== 'string' || answers[key].length > 4000 ||
      (paper[key].type === 'mcq' && !/^[0-3]?$/.test(answers[key])))) {
      return json({ error: 'These answers could not be read. Check them and submit again.' }, 400);
    }
    const responses = paper.map((_, index) => answers[index] ?? '');
    const previous = await savedResult();
    if (previous) return json(previous);
    const review = await evaluate(tests.ai ? env : {}, paper, responses, grade, lesson.language);
    const marks = review.reduce((sum,r)=>sum+r.earned,0);
    const save = db.prepare(`INSERT INTO ${table} (lesson_id, answers, marks_obtained)
      VALUES (?, ?, ?) ON CONFLICT (lesson_id) DO NOTHING`).bind(lesson.id, JSON.stringify(responses), Math.round(marks * 10) / 10);
    const details = db.prepare('INSERT OR IGNORE INTO marking VALUES(?,?,?)').bind(lesson.id,table,JSON.stringify(review));
    await db.batch([save,details]);
    return json(await savedResult());
  }
  return json({ error: 'Method unavailable.' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    try {
      return await handleApi(request, env.DB, url, env);
    } catch (error) {
      console.error('Demo API request failed', error.message);
      return json({ error: 'The demo could not complete the request.' }, 500);
    }
  },
};
