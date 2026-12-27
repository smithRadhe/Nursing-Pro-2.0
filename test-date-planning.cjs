const ts = require('typescript');
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const source = fs.readFileSync('src/lib/date-planning.ts', 'utf8');
const javascript = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const moduleShim = { exports: {} };
vm.runInNewContext(`(function(exports, require, module) { ${javascript}\n})(module.exports, require, module);`, {
  module: moduleShim, require, Date, Error, Math,
});
const planner = moduleShim.exports;
const today = new Date(2026, 11, 27, 12);

const secondTrimester = planner.calculatePregnancyProgress('2026-09-20', 28, today);
assert.deepEqual(
  [secondTrimester.weeks, secondTrimester.days, secondTrimester.trimester, secondTrimester.completedTrimesters],
  [14, 0, 2, 1],
);
assert.equal(secondTrimester.classification, 'Preterm');
const postTerm = planner.calculatePregnancyProgress('2026-03-08', 28, today);
assert.equal(postTerm.weeks, 42);
assert.equal(postTerm.classification, 'Post-term');
assert.throws(() => planner.calculatePregnancyProgress('2027-01-01', 28, today), /future/);
assert.throws(() => planner.calculatePregnancyProgress('2025-12-20', 28, today), /45 weeks/);
assert.throws(() => planner.calculatePregnancyProgress('2026-09-20', 19, today), /cycle length/);

const uip = planner.buildVaccineSchedule('2026-01-31', 'india-uip');
assert.equal(uip.length, 9);
assert.equal(uip[0].interval, 'Birth');
assert.equal(uip[1].date.getTime() - uip[0].date.getTime(), 42 * 86400000);
assert.equal(uip[4].date.getMonth(), 9); // 9 calendar months after 31 January is 31 October.

const td = planner.getPregnancyTdPlan('2026-09-20', '2026-10-01', false);
assert.equal(td.length, 2);
assert.equal(td[1].date.getDate(), 29); // 28 days after 1 October.
const booster = planner.getPregnancyTdPlan('2026-09-20', '2026-10-01', true);
assert.equal(booster.length, 1);
assert.throws(() => planner.getPregnancyTdPlan('2026-09-20', null, false), /actual planned\/received Td/);

console.log('Date-planning tests passed: GA, trimester, term status, validation, UIP dates, Td-1/Td-2 and booster path.');
