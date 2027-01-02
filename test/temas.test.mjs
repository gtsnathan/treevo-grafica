import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../temas.js';
const {TEMAS, temaDe, dia} = globalThis.TreevoTemas;
const em = (a,m,d) => temaDe(dia(a,m,d))?.tema.id ?? null;
test('datas', () => {
  for (const [a,m,d,id] of [[2027,1,1,'ano-novo'],[2027,1,6,'ano-novo'],[2027,1,7,null],[2027,1,14,null],[2027,1,15,'volta-as-aulas'],[2027,2,4,'volta-as-aulas'],[2027,2,5,'carnaval'],[2027,2,9,'carnaval'],[2027,2,11,null],[2028,2,10,'volta-as-aulas'],[2028,2,11,null],[2027,3,8,'mulher'],[2027,3,28,'pascoa'],[2027,3,29,'novo-hamburgo'],[2027,4,5,'novo-hamburgo'],[2027,4,11,'novo-hamburgo'],[2027,4,12,null],[2028,4,5,'novo-hamburgo'],[2028,4,6,null],[2027,5,5,'maes'],[2027,5,6,'ascensao'],[2027,5,7,'maes'],[2027,5,27,'corpus-christi'],[2027,7,25,'imigracao'],[2027,5,9,'maes'],[2027,5,10,null],[2027,6,12,'namorados'],[2027,6,24,'festa-junina'],[2027,8,8,'pais'],[2027,9,7,'independencia'],[2027,9,20,'farroupilha'],[2027,10,12,'criancas'],[2027,10,15,'professores'],[2027,10,31,'halloween'],[2027,12,25,'natal'],[2027,12,26,'natal'],[2027,12,27,'ano-novo'],[2028,4,16,'pascoa'],[2028,5,14,'maes']]) assert.equal(em(a,m,d), id, `${a}-${m}-${d}`);
});
test('ano novo mostra o ano que chega', () => { assert.equal(temaDe(dia(2027,12,31)).ano, 2028); assert.equal(temaDe(dia(2028,1,1)).ano, 2028); });
test('todas as figuras existem', () => { for (const t of TEMAS) for (const k of [t.logo, ...t.cai]) assert.ok(k === 'ano' || fs.existsSync(new URL(`../3d/${k}.webp`, import.meta.url)), k); for (const t of TEMAS) for (const k of [t.figura, t.segunda, ...(t.passa?.fig ?? [])].filter(Boolean)) assert.ok(fs.existsSync(new URL(`../3d/g/${k}.webp`, import.meta.url)), 'g/' + k); for (let n = 0; n < 10; n++) assert.ok(fs.existsSync(new URL(`../ano/${n}.webp`, import.meta.url))); });
