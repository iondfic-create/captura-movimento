// autoteste da matemática: gera e exporta uma animação a partir de um quadro falso
const assert = require('assert'), fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const calc = html.match(/<script id="calc">([\s\S]*?)<\/script>/)[1];
const f = new Function(calc + 'return {animacao, amostrar, editar, exportar, modelo, ligar, fechar, corrigirBracos, aprumar, separar, invasao}')();
const q = {head: [0, 0, 0], rightArm: {d: {x: 0, y: -1, z: 0}, c: null}};
const anim = f.animacao([q, q, q], 'x', false, null, true, 15);
const linha = f.editar(f.amostrar(anim, 15), [{tipo: 'repetir', a: 0, b: 3}]);
assert.strictEqual(linha.length, 6);
assert.ok(f.exportar(linha, 'x', true, 15).animations['animation.x'].bones.rightArm);
assert.strictEqual(f.modelo()['minecraft:geometry'][0].bones.length, 11);
const a0 = [0], a9 = [9];
assert.deepStrictEqual(f.ligar([a0, a0, a0, a9, a9]), [[0], [3], [6], [9], [9]]);
// pulo: quadril sobe meia perna em um quadro
const em = y => ({quadril: {y, perna: 0.4}});
const pulo = f.animacao([em(0.5), em(0.3), em(0.5)], 'x', false, null, true, 15);
const alt = f.exportar(f.amostrar(pulo, 15), 'x', false, 15).animations['animation.x'].bones.root.position;
assert.ok(alt['0.07'][1] > alt['0.00'][1]);
// loop: último quadro chega perto do primeiro, pelo caminho curto
const volta = f.fechar([0, 90, 180, 350].map(v => ({head: [v, 0, 0]})), 1);
assert.deepStrictEqual(volta.map(q => q.head[0]), [0, 90, 180, 355]);
// braço caído com profundidade ruidosa em alguns quadros não pode dobrar os outros
const caido = z => Array.from({length: 33}, (_, i) => ({x: 0, y: i === 13 || i === 14 ? 0.3 : i === 15 || i === 16 ? 0.55 : 0, z: i >= 13 && i <= 16 ? z : 0}));
const braco = f.corrigirBracos(Array.from({length: 20}, (_, i) => caido(i < 4 ? 0.3 : 0)));
assert.ok(Math.abs(braco[10][13].z) < 0.01 && Math.abs(braco[0][13].z) < 0.06);
// suavizar achata um pico só dentro do trecho
const pico = [0, 0, 50, 0, 0].map(v => ({head: [v, 0, 0]}));
assert.deepStrictEqual(f.editar(pico, [{tipo: 'suavizar', a: 2, b: 3}]).map(q => q.head[0]), [0, 0, 10, 0, 0]);
// espelhar, congelar e força
const par = [{rightArm: [10, 20, 30]}, {rightArm: [30, 20, 30]}];
const op = (tipo, vezes) => f.editar(par, [{tipo, a: 0, b: 2, vezes}]);
assert.deepStrictEqual(op('espelhar')[0], {leftArm: [10, -20, -30]});
assert.deepStrictEqual(op('congelar')[1].rightArm, [10, 20, 30]);
assert.deepStrictEqual(op('forca', 2).map(q => q.rightArm[0]), [0, 40]);
// tronco torto: pernas paradas voltam para a vertical
const torta = {d: {x: 0, y: -Math.cos(0.3), z: Math.sin(0.3)}, c: null};
const reto = f.aprumar([{rightLeg: torta, leftLeg: torta}])[0];
assert.ok(Math.abs(reto.rightLeg.d.z) < 1e-9 && reto.rightLeg.d.y < -0.999);
// braço enfiado no tronco sai; braço em repouso não muda
const ossos = f.modelo()['minecraft:geometry'][0].bones;
for (const z of [25, -25]) {
  const dentro = {rightArm: [0, 0, z]};
  const antes = f.invasao(dentro, 'rightArm', ['body'], ossos);
  const depois = f.invasao(f.separar([dentro], ['tronco'])[0], 'rightArm', ['body'], ossos);
  assert.ok(antes ? depois < 0.01 : depois === 0, z + ' ' + antes + ' ' + depois);
}
assert.deepStrictEqual(f.separar([{rightArm: [0, 0, 0]}], ['tronco', 'cabeca'])[0].rightArm, [0, 0, 0]);
console.log('ok');
