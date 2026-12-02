import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import {know,learn,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {advanceProgram,startProgram} from './live-magic.mjs';

const {aethariWords, normalizeAethari} = globalThis.SpellCompiler;

test('the bridge words have independent identities, translations and capabilities', () => {
  const definitions = ['keth','torr','tov'].map(id=>aethariWords[id]);
  assert.deepEqual(definitions.map(({id, family, translation}) => [id, family, translation]), [
    ['keth', 'essence', 'Force'],
    ['torr', 'behaviour', 'Push'],
    ['tov', 'designation', 'Selected object']
  ]);
  for (const word of definitions) {
    assert.equal(word.discovery, 'bridge-inscription');
    assert.equal(word.requiresAttunement, true);
  }
  assert.ok(aethariWords.keth.operations.includes(aethariWords.torr.operation));
});

test('Aethari text and word IDs produce the same reusable, nameless Push definition', () => {
  const learned = {name: 'Push', phrase: 'Keth Torr Tov'};
  const authored = {name: 'Shift the Beam', phrase: ['keth', 'torr', 'tov']};
  const definition = normalizeAethari(learned.phrase);
  assert.deepEqual(definition, normalizeAethari(authored.phrase));
  assert.deepEqual(definition, normalizeAethari('  KETH\nTorr\tTOV  '));
  assert.deepEqual(JSON.parse(JSON.stringify(definition)), definition);
  assert.deepEqual(definition, {
    schemaVersion: 1,
    wordIds: ['keth', 'torr', 'tov'],
    inferredWordIds: [],
    translation: 'Push the selected object away.',
    form: null,
    anchor: null,
    recipient: {selection: 'aim', kind: 'object', requiredProperties: ['movable', 'mass', 'transform']},
    filter: null,
    operations: [{id: 'impulse', essenceId: 'keth', magnitude: {scope: 'essence', multiplier: 1}, direction: 'away', origin: 'caster'}],
    children: []
  });
});

test('omitting Tov requires caller-supplied aim at an eligible object', () => {
  const missing = {code: 'missing-word', wordIndex: 2, message: 'Add Tov (Selected object).'};
  assert.throws(() => normalizeAethari('Keth Torr'), missing);
  const pillar = {kind: 'object', properties: ['mass', 'transform']};
  assert.throws(() => normalizeAethari('Keth Torr', {aim: pillar}), missing);

  const beam = {kind: 'object', properties: ['movable', 'mass', 'transform']};
  const inferred = normalizeAethari('Keth Torr', {aim: beam});
  assert.deepEqual(inferred, {
    ...normalizeAethari('Keth Torr Tov'),
    wordIds: ['keth', 'torr'],
    inferredWordIds: ['tov']
  });
});

test('diagnostics locate misplaced and unknown words in the authored phrase', () => {
  assert.throws(() => normalizeAethari('Keth Tov Torr'), {
    code: 'misplaced-word', wordIndex: 1, message: /Expected Torr.*Move Tov/
  });
  assert.throws(() => normalizeAethari('Keth Torr Tov Tov'), {
    code: 'misplaced-word', wordIndex: 3
  });
  assert.throws(() => normalizeAethari('Keth Unknown Tov'), {
    code: 'unknown-word', wordIndex: 1
  });
});

function bridgeField() {
  const field = Field.create();
  field.regen = 0;
  field.bounds = [-20, 20, -20, 20];
  Object.assign(field.objects.self, {x: 0, z: 0});
  field.objects.beam = {
    id: 'beam', name: 'Loose beam', x: 6, y: 0, z: 0, movable: true,
    vx: 0, vy: 0, vz: 0, props: {MASS: 4}
  };
  return field;
}

test('the learned and renamed authored Push move a beam identically at 6 m for 5 aether', () => {
  const inheritedField = bridgeField(), authoredField = bridgeField();
  const reader = newProgress(), author = newProgress();
  const direct = {source: 'Keth Torr Tov'};
  assert.throws(() => prepareCast(reader, inheritedField.objects, 'beam', direct), /Learn these words.*KETH, TORR, TOV/);
  learn(reader, 'bridge_push');
  const inherited = prepareCast(reader, inheritedField.objects, 'beam', {id: 'bridge_push'});
  know(author, 'KETH', 'TORR', 'TOV');
  const id = saveRecipe(author, 'Shift the Beam', 'KET TOR TOV', authoredField.objects);
  author.slots[1] = id;
  assert.equal(saveRecipe(author, 'Slide the Beam', direct.source, authoredField.objects, id), id);
  const restored = restoreProgress(JSON.stringify(author));
  assert.equal(restored.slots[1], id);
  assert.equal(restored.custom[0].name, 'Slide the Beam');
  assert.equal(restored.bindings.KETH, 'KET');
  const authored = prepareCast(restored, authoredField.objects, 'beam', {id});
  assert.deepEqual(authored, inherited);
  const results = [[inheritedField, inherited], [authoredField, authored]].map(([field, plan]) => {
    const {beam, self} = field.objects;
    const [node] = plan.body;
    const reading = Field.quote(field, node, undefined, {checkAether: false});
    assert.equal(reading.cost, 5);
    assert.equal(reading.targetDistance, 6);
    assert.match(SpellEngine.explain(plan, field.objects), /Instantaneous · reach 6 m/);
    const results = [];
    const running = advanceProgram(startProgram(plan, field.time), field, n => Field.cast(field, n), result => results.push(result));
    assert.equal(running, false);
    assert.deepEqual(results, ['Pushed Loose beam · −5.0 ae']);
    assert.equal(self.props.AETHER, 35);
    assert.equal(beam.vx, 3);
    assert.equal(beam.vz, 0);
    assert.equal(field.impacts.length, 1);
    for (let step = 0; step < 50; step++) Field.tick(field, .02);
    assert.ok(beam.x > 6.75, 'the beam reaches the handoff side of the fixture');
    return {x: beam.x, y: beam.y, z: beam.z, aether: self.props.AETHER};
  });
  assert.deepEqual(...results);
});

test('Push revalidates its recipient and reserve at release without changing the field on rejection', () => {
  const author = newProgress();
  know(author, 'KETH', 'TORR', 'TOV');
  for (const [change, expected, previewWarning] of [
    [field => {field.objects.beam.movable = false;}, /fixed in place/, true],
    [field => {field.objects.beam.x = 6.001;}, /Walk closer.*6 m/, true],
    [field => {field.objects.self.props.AETHER = 4.99;}, /Not enough aether/, false],
    [field => {field.lineBlocked = () => true;}, /clear line of sight/, true],
    [field => {delete field.objects.beam;}, /Aim at a movable object/, true]
  ]) {
    const field = bridgeField();
    const [node] = prepareCast(author, field.objects, 'beam', {source: 'Keth Torr Tov'}).body;
    change(field);
    const reserve = field.objects.self.props.AETHER;
    const preview = Field.quote(field, node, undefined, {checkAether: false});
    assert.equal(preview.cost, 5);
    if (previewWarning) assert.match(preview.warning, expected);
    assert.throws(() => Field.cast(field, node), expected);
    assert.equal(field.objects.self.props.AETHER, reserve);
    assert.equal(field.objects.beam?.vx ?? 0, 0);
    assert.deepEqual(field.impacts, []);
  }
  const field = bridgeField();
  field.objects.self.props.AETHER = 5;
  Field.cast(field, prepareCast(author, field.objects, 'beam', {source: 'Keth Torr Tov'}).body[0]);
  assert.equal(field.objects.self.props.AETHER, 0);
});

test('live aim can infer Tov only from an eligible object and still requires its attunement', () => {
  const author = newProgress(), field = bridgeField();
  know(author, 'KETH', 'TORR');
  const source = 'Keth Torr';
  assert.throws(() => saveRecipe(author, 'Implicit push', source, field.objects), /Add Tov/);
  assert.throws(() => prepareCast(author, field.objects, 'beam', {source}), /Learn these words.*TOV/);
  know(author, 'TOV');
  assert.throws(() => prepareCast(author, field.objects, 'well', {source}), /Add Tov/);
  const plan = prepareCast(author, field.objects, 'beam', {source});
  assert.deepEqual(plan.body[0].definition.inferredWordIds, ['tov']);
  assert.match(SpellEngine.explain(plan, field.objects), /Tov \(Selected object\) inferred from aim/);
  assert.equal(prepareCast(author, field.objects, 'beam', {id: 'push', aimProjectiles: true}).body[0].op, 'PROJECT');
});
