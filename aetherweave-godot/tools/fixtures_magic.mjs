// Run from any directory: node tools/fixtures_magic.mjs [legacy-directory]
// The legacy checkout is read only. The fixture is written into the Godot project.
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const legacy = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../../aetherweave-3js/', import.meta.url));
const sources = [
  'compiler.js', 'engine.js', 'field.js', 'village/live-magic.mjs', 'village/adventure.mjs',
  'village/aethari.test.mjs', 'village/magnitude.test.mjs', 'village/m04-casting.test.mjs',
  'village/ring.test.mjs', 'village/book-jobs.test.mjs',
];
const sourceHashes = Object.fromEntries(sources.map(path => [path, createHash('sha256').update(readFileSync(resolve(legacy, path))).digest('hex')]));
const fromLegacy = path => import(pathToFileURL(resolve(legacy, path)));
await fromLegacy('compiler.js');
await fromLegacy('engine.js');
await fromLegacy('field.js');
const {compileLive} = await fromLegacy('village/live-magic.mjs');
const {know, learn, newProgress, prepareCast} = await fromLegacy('village/adventure.mjs');
const {combustible} = await fromLegacy('village/book-jobs.mjs');

const cases = [
  ['least-push', 'Keth Min Min Torr Tov'], ['lesser-push', 'Keth Min Torr Tov'],
  ['push', 'Keth Torr Tov'], ['greater-push', 'Keth Ghar Torr Tov'],
  ['greatest-push', 'Keth Ghar Ghar Torr Tov'], ['implied-push', 'Keth Torr', true],
  ['firebolt', 'Vael Draev Tov'], ['waterbolt', 'Nyr Draev Tov'],
  ['lesser-waterbolt', 'Nyr Min Draev Tov'], ['seeking-firebolt', 'Vael Draev Tov Kyren'],
  ['stationary-ring', 'Vael Cyr Thren'], ['inferred-ring', 'Vael Thren'],
  ['bound-ring', 'Vael Cyr Thren Kaer Sae'], ['sustained-ring', 'Vael Cyr Thren Kaer Sae Aev'],
  ['sustained-large-ring', 'Vael Ghar ( Ghar Cyr ) Kaer Sae Thren Aev'],
];
const aim = {dx: 1, dy: 0, dz: 0, target: 'beam'};
function newField() {
  const field = Field.create();
  field.regen = 0;
  const self = field.objects.self;
  Object.assign(self, {x: 0, y: 0, z: 0});
  const beam = {id: 'beam', name: 'Loose beam', x: 6, y: 0, z: 0, movable: true, vx: 0, vy: 0, vz: 0, props: {MASS: 4}};
  field.objects = {self, beam};
  return field;
}

const plans = cases.map(([id, phrase, implied = false]) => {
  const field = newField();
  const [node] = compileLive(phrase, field.objects, implied ? 'beam' : undefined).body;
  const quote = Field.quote(field, node, aim, {checkAether: false});
  let expected;
  if (node.op === 'IMPULSE') {
    const {reach, impulse, cost} = SpellEngine.impulseSpec(node.definition);
    expected = {form: 'impulse', range: reach, impulse, cost};
  } else if (node.op === 'RING') {
    const {radius, innerRadius, outerRadius, height, bound, upkeep, duration, initialCost, strength, damage} = node;
    expected = {form: 'ring', range: 0, radius, inner_radius: innerRadius, outer_radius: outerRadius, height, bound, upkeep, duration, cost: initialCost, strength, damage};
  } else {
    Field.cast(field, node, aim);
    const {speed, damage, push, radius} = field.shots[0];
    expected = {form: 'bolt', range: node.reach, cost: quote.cost, speed, damage, push, radius, strength: node.strength, duration: node.duration, seek: node.seek};
  }
  return {id, phrase, aim_eligible: implied, expected: {...expected, definition: node.definition}};
});

const invalid = ['Keth Torr', 'Keth Tov Torr', 'Keth Horr Tov', 'Keth Torr Tov Tov', 'Keth Min Ghar Torr Tov', 'Keth Ghar Ghar Ghar Torr Tov', 'Vael Cyr Thren Aev'];
const invalidPlans = invalid.map(phrase => {
  try { SpellCompiler.normalizeAethari(phrase); }
  catch ({code, wordIndex}) { return {phrase, code, word_index: wordIndex}; }
  throw new Error(`Legacy grammar accepted ${phrase}`);
});

const pushScenarios = [
  {id: 'exact-range', x: 6, reserve: 5}, {id: 'out-of-range', x: 6.001, reserve: 5},
  {id: 'insufficient-aether', x: 6, reserve: 4.99}, {id: 'fixed', x: 6, reserve: 5, fixed: true},
  {id: 'cover', x: 6, reserve: 5, blocked: true}, {id: 'missing', x: 6, reserve: 5, missing: true},
];
const pushes = pushScenarios.map(scenario => {
  const field = newField();
  const [node] = compileLive('Keth Torr Tov', field.objects, 'beam').body;
  field.objects.self.props.AETHER = scenario.reserve;
  field.objects.beam.x = scenario.x;
  field.objects.beam.movable = !scenario.fixed;
  field.lineBlocked = () => !!scenario.blocked;
  if (scenario.missing) delete field.objects.beam;
  let accepted = true;
  try { Field.cast(field, node); }
  catch { accepted = false; }
  return {...scenario, expected: {accepted, reserve: field.objects.self.props.AETHER, vx: field.objects.beam?.vx ?? 0, impacts: field.impacts.length}};
});

const permissionField = newField();
const pupil = newProgress();
learn(pupil, 'bridge_push');
const inherited = prepareCast(pupil, permissionField.objects, 'beam', {id: 'bridge_push'});
const author = newProgress();
know(author, 'KETH', 'TORR', 'TOV');
const authored = prepareCast(author, permissionField.objects, 'beam', {source: 'KET TOR TOV'});
const knowledge = {phrase: 'Keth Torr Tov', recipe: 'bridge_push', attuned: ['keth', 'torr', 'tov'], identical_plans: JSON.stringify(inherited) === JSON.stringify(authored)};

const field = newField();
const coals = {id: 'coals', x: 3, y: 0, z: 0, ...combustible({embers: true})};
field.objects = {self: field.objects.self, coals};
function timedShot(phrase, direction) {
  const [node] = compileLive(phrase, field.objects).body;
  const reserve = field.objects.self.props.AETHER;
  Field.cast(field, node, direction);
  for (let step = 0; step < 20; step++) Field.tick(field, 0.02);
  return {spent: reserve - field.objects.self.props.AETHER, temperature: coals.props.TEMPERATURE, burning: !!coals.props.BURNING, moisture: coals.props.MOISTURE};
}
const properties = {
  fire: timedShot('Vael Draev Tov', aim),
  quench: timedShot('Nyr Draev Tov', aim),
  miss: timedShot('Nyr Draev Tov', {dx: 0, dy: 0, dz: -1}),
};

const output = {
  schema_version: 1,
  source: {reference_commit: '6004e922580caca6fb218a3583f6fcda69e5d00a', hashes_sha256: sourceHashes},
  units: {range: 'm', speed: 'm/s', impulse: 'N·s', cost: 'ae', upkeep: 'ae/s', duration: 's', bolt_strength: 'J'},
  epsilon: 0.000001,
  plans, invalid_plans: invalidPlans, pushes, knowledge, properties,
};
writeFileSync(new URL('../tests/magic_legacy.json', import.meta.url), `${JSON.stringify(output, null, 2)}\n`);
