import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prazoTexto} from '../src/email-ia.js';
// O site e o e-mail automático precisam prometer a mesma data.
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const trecho = html.slice(html.indexOf('const FERIADOS = '), html.indexOf('const prazoTxt'));
const diasUteis = new Function(trecho + 'return diasUteis')();
test('prazo pula feriados nacionais, do RS e de Novo Hamburgo', t => {
  for (const [hoje, fim] of [['2027-01-01','15/01'],['2027-03-22','07/04'],['2027-04-30','17/05'],['2027-05-24','08/06'],['2027-09-06','22/09']]) {
    t.mock.timers.enable({apis:['Date'], now:new Date(hoje + 'T15:00:00Z')});
    assert.ok(prazoTexto().includes(fim), `${hoje}: ${prazoTexto()}`);
    assert.equal(diasUteis(10).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}), fim);
    t.mock.timers.reset();
  }
});
