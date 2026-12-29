// autoteste da matemática: gera e exporta uma animação a partir de um quadro falso
const assert = require('assert'), fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const calc = html.match(/<script id="calc">([\s\S]*?)<\/script>/)[1];
const f = new Function(calc + 'return {animacao, amostrar, editar, exportar, modelo, ligar}')();
const q = {head: [0, 0, 0], rightArm: {d: {x: 0, y: -1, z: 0}, c: null}};
const anim = f.animacao([q, q, q], 'x', false, null, true, 15);
const linha = f.editar(f.amostrar(anim, 15), [{tipo: 'repetir', a: 0, b: 3}]);
assert.strictEqual(linha.length, 6);
assert.ok(f.exportar(linha, 'x', true, 15).animations['animation.x'].bones.rightArm);
assert.strictEqual(f.modelo()['minecraft:geometry'][0].bones.length, 10);
const a0 = [0], a9 = [9];
assert.deepStrictEqual(f.ligar([a0, a0, a0, a9, a9]), [[0], [3], [6], [9], [9]]);
console.log('ok');
