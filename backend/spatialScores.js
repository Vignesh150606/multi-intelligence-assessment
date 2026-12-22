import { spatialSets } from '../src/components/spatialSets.js';

export const readSets = 'SELECT set_id, score FROM spatial_attempts WHERE student = ?';
export const saveSet = `INSERT INTO spatial_attempts (student, set_id, score, answers)
    VALUES (?, ?, ?, ?) ON CONFLICT (student, set_id)
    DO UPDATE SET score = excluded.score, answers = excluded.answers`;

export function gradeSet(body) {
    const set = spatialSets.find(s => s.id === body?.setId);
    const answers = body?.answers;
    if (!set || !answers || typeof answers !== 'object' || Array.isArray(answers)) return null;
    const questions = set.blocks.flatMap(b => b.questions);
    if (Object.entries(answers).some(([id, choice]) =>
        !questions.some(q => q.id === id) || !Number.isInteger(choice) || choice < 0 || choice > 3)) return null;
    const sum = list => list.reduce((total, q) => total + q.weight, 0);
    const points = sum(questions.filter(q => answers[q.id] === q.answer));
    return Math.round(points * 100 / sum(questions));
}

export function withSpatialScores(rows, sets) {
    // Earlier releases saved only one Spatial score. Identify it by the stored question IDs.
    const prior = rows.find(row => row.type === 'Spatial' && row.is_completed);
    const scores = Object.fromEntries(sets.map(row => [row.set_id, row.score]));
    if (prior?.prior_question) {
        if (/^spatial_\d+_\d+$/.test(prior.prior_question)) scores.science ??= prior.score;
        if (/^spatial_(cube|turn|count|views|maze)_/.test(prior.prior_question)) scores.models ??= prior.score;
    }
    const values = Object.values(scores);
    if (!values.length) return rows;
    const score = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
    return [...rows.filter(row => row.type !== 'Spatial'),
        { type: 'Spatial', score, is_completed: 1, sets: scores }];
}
