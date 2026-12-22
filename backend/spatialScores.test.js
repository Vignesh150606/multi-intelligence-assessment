import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { gradeSet, withSpatialScores, saveSet, readSets } from './spatialScores.js';
import { spatialSets } from '../src/components/spatialSets.js';

test('sets have unique questions, independent scores and no credit for blanks', () => {
    const ids = new Set();
    for (const set of spatialSets) {
        const questions = set.blocks.flatMap(block => block.questions);
        assert.equal(questions.length, 15);
        for (const q of questions) {
            ids.add(q.id);
            assert.equal(q.options.length, 4);
            assert.ok(q.options[q.answer]);
        }
        const answers = Object.fromEntries(questions.map(q => [q.id, q.answer]));
        assert.equal(gradeSet({ setId: set.id, answers }), 100);
        assert.equal(gradeSet({ setId: set.id, answers: {} }), 0);
        assert.equal(gradeSet({ setId: set.id, answers: { unknown: 2 } }), null);
    }
    assert.equal(ids.size, 45);
});

test('retakes update one set and earlier scores remain associated with their source', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(readFileSync(new URL('../cloudflare/migrations/0002_spatial_sets.sql', import.meta.url), 'utf8'));
    const original = [{ type:'Spatial', is_completed:1, score:70, prior_question:'spatial_cube_roll' }];
    const result = () => withSpatialScores(original,db.prepare(readSets).all('demo'))[0];
    const save = (id,score) => db.prepare(saveSet).run('demo',id,score,'{}');
    assert.equal(result().sets.models,70);
    save('pictures',90);
    assert.equal(result().score,80);
    save('science',50);
    save('pictures',60);
    assert.equal(result().score,60);
    save('models',100);
    assert.deepEqual(result().sets, { science:50, pictures:60, models:100 });
    assert.equal(db.prepare(readSets).all('other').length,0);
    db.close();
});
