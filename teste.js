// autoteste da matemática: gera e exporta uma animação a partir de um quadro falso
const assert = require('assert'), fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const calc = html.match(/<script id="calc">([\s\S]*?)<\/script>/)[1];
const f = new Function(calc + 'return {animacao, amostrar, editar, exportar, modelo, ligar, fechar, corrigirBracos, aprumar, separar, invasao, pose, fundir, atraso}')();
const q = {head: [0, 0, 0], rightArm: {d: {x: 0, y: -1, z: 0}, c: null}};
const anim = f.animacao([q, q, q], 'x', false, null, true, 15);
const linha = f.editar(f.amostrar(anim, 15), [{tipo: 'repetir', a: 0, b: 3}]);
assert.strictEqual(linha.length, 6);
assert.ok(f.exportar(linha, 'x', true, 15).animations['animation.x'].bones.rightArm);
assert.strictEqual(f.modelo()['minecraft:geometry'][0].bones.length, 12);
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
// tronco e ombros a partir dos 33 pontos: pessoa em pé, depois inclinada com o ombro esquerdo à frente
const pontos = (frente, ombro) => {
  const p = Array.from({length: 33}, () => ({x: 0, y: 0, z: 0, visibility: 1}));
  const por = (i, x, y, z) => Object.assign(p[i], {x, y, z});
  por(11, 0.2, -0.5, -frente - ombro); por(12, -0.2, -0.5, -frente + ombro);
  por(23, 0.1, 0, 0); por(24, -0.1, 0, 0); por(25, 0.1, 0.4, 0); por(26, -0.1, 0.4, 0); por(27, 0.1, 0.8, 0); por(28, -0.1, 0.8, 0);
  return p;
};
const img = Array.from({length: 33}, () => ({x: 0.5, y: 0.5}));
const poses = [[0, 0], [0, 0], [0.2, 0.1]].map(a => f.pose(pontos(...a), img));
const com = ombros => f.amostrar(f.animacao(poses, 'x', false, null, true, 15, false, ['chest'], false, ombros), 15)[2];
const giro = com(false), solto = com(true);
assert.ok(giro.chest[0] > 5 && giro.chest[1] > 5, 'inclina e gira ' + giro.chest);
assert.ok(Math.abs(giro.rightLeg[0]) < 3, 'perna fica em pé ' + giro.rightLeg);
assert.strictEqual(solto.chest[1], 0);
assert.ok(solto['leftArm.pos'][2] < 0 && solto['rightArm.pos'][2] > 0);
assert.ok(f.exportar([solto], 'x', false, 15).animations['animation.x'].bones.leftArm.position);
// cabeça inclina para o lado e o corpo todo vira
const virado = (rad, orelha) => {
  const p = pontos(0, 0);
  for (const v of p) [v.x, v.z] = [v.x * Math.cos(rad), v.x * -Math.sin(rad)];
  Object.assign(p[7], {x: 0.1 * Math.cos(rad), y: -0.7 + orelha, z: -0.1 * Math.sin(rad)});
  Object.assign(p[8], {x: -0.1 * Math.cos(rad), y: -0.7 - orelha, z: 0.1 * Math.sin(rad)});
  Object.assign(p[0], {y: -0.7, z: -0.1});
  return f.pose(p, img);
};
const giros = f.amostrar(f.animacao([virado(0, 0), virado(0, 0), virado(1, 0.05)], 'x', false, null, true, 15, false, ['chest'], false, false, true), 15)[2];
assert.ok(giros.root[1] > 30, 'corpo vira ' + giros.root);
assert.ok(giros.head[2] > 10, 'cabeça inclina ' + giros.head);
// duas câmeras a 90°, com profundidade errada e começo diferente: a junção acerta
const real = i => Array.from({length: 33}, (_, k) => ({x: k % 2 ? 0.2 : -0.2, y: (k % 5) * 0.1 + Math.sin(i / 3 + k) * 0.2, z: [11, 12, 23, 24].includes(k) ? 0 : (k % 3) * 0.1, visibility: 1}));
const camera = (giro, comeco, n) => ({aspecto: 1, imagens: Array.from({length: n}, () => img), pontos: Array.from({length: n}, (_, i) =>
  real(i + comeco).map(p => ({...p, x: p.x * Math.cos(giro) + p.z * Math.sin(giro), z: (p.z * Math.cos(giro) - p.x * Math.sin(giro)) * 0.5})))});
const a = camera(0, 0, 40), b = camera(Math.PI / 2, -4, 44);
assert.strictEqual(f.atraso(a.pontos, b.pontos), 4);
// cada câmera achata a profundidade pela metade
const erro = l => l.reduce((t, p, i) => t + p.reduce((u, q, k) => u + Math.abs(q.z - real(i)[k].z), 0), 0);
assert.ok(erro(f.fundir([b, a]).pontos) < erro(a.pontos) * 0.5);
console.log('ok');
