import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  fmtPctBps,
  formatCentsForInput,
  formatTenthsForInput,
  parseEurCentsStrict,
  parseTenthsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeBeKinderopvang
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  assert.equal(plan.status, 'planned');
});

test('manual update instructions, static traceRuleVal, and offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="nl-BE"[^>]*\bdata-region="BE"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('bilingual nl-BE (primary) + en dictionary completeness and fallback', () => {
  assert.deepEqual(Object.keys(messages), ['nl-BE', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['nl-BE'])) {
      assert.ok(t[field]?.trim(), `${lang}.${field} missing`);
    }
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(t[field], `index.html data-text="${field}" missing in ${lang}`);
    }
  }
  assert.equal(matchLanguage('nl'), 'nl-BE');
  assert.equal(matchLanguage('nl-NL'), 'nl-BE');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fr-BE']), 'nl-BE');
  assert.equal(detectLanguage(['en-US']), 'en');
});

test('all 29 independent-hand-calculation Oracles match computeBeKinderopvang exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 29);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeBeKinderopvang(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('2026 calendar-year split (9 mo JAN + 3 mo OCT) exact BigInt arithmetic', () => {
  // €90,000 half-day 60%: Jan €355.00/mo * 9 = €3,195.00; Oct €358.40/mo * 3 = €1,075.20 -> €4,270.20 gross, €1,868.40 fed -> €2,401.80 net
  const r = computeBeKinderopvang({
    jointTaxableIncomeEur: '90000.00',
    qualifyingChildren: '1',
    stayDuration: 'half',
    daysPerMonth: '20',
    singleParentTax: '0',
    municipalSurtaxPct: '0.0'
  });
  assert.equal(r.ok, true);
  assert.equal(r.janGrossDailyCents, 1775);
  assert.equal(r.octGrossDailyCents, 1792);
  assert.equal(r.splitGrossAnnualCents, 427020);
  assert.equal(r.splitTaxSavingAnnualCents, 186840);
  assert.equal(r.splitNetAnnualCents, 240180);

  // P1-01 half-cent combined annual qualifying expense: €15,000, 1 child, full day, 2 days/mo
  // 9m*2*€6.47 (€116.46) + 3m*2*€6.68 (€40.08) = €156.54 -> 45% = €70.44 exact, net = €86.10 exact
  const r2 = computeBeKinderopvang({
    jointTaxableIncomeEur: '15000.00',
    qualifyingChildren: '1',
    stayDuration: 'full',
    daysPerMonth: '2',
    singleParentTax: '0',
    municipalSurtaxPct: '0.0'
  });
  assert.equal(r2.ok, true);
  assert.equal(r2.splitGrossAnnualCents, 15654);
  assert.equal(r2.splitTaxSavingAnnualCents, 7044);
  assert.equal(r2.splitNetAnnualCents, 8610);
});

test('P2-01 conflicting explicit rulePeriod and evaluationDate rejected cleanly', () => {
  const r1 = computeBeKinderopvang({ rulePeriod: 'jan' }, { evaluationDate: '2026-10-15' });
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'period-date-mismatch');
  const r2 = computeBeKinderopvang({ rulePeriod: 'oct', evaluationDate: '2026-06-15' });
  assert.equal(r2.ok, false);
  assert.equal(r2.reason, 'period-date-mismatch');
  const r3 = computeBeKinderopvang({ rulePeriod: 'jan', evaluationDate: '2026-06-15' });
  assert.equal(r3.ok, true);
});

test('P0-01 & P1-03 strict stateSchema roundtrip, opt-in save/reload, and opt-out delayed-write race', async () => {
  const CK = require('../calc-kit.js');
  const schema = CK.createStrictStateSchema({
    rulePeriod: { type: 'enum', options: ['oct', 'jan'], default: 'oct' },
    jointTaxableIncomeCents: { type: 'int', min: 0, max: 100000000, default: 5000000, v2String: true },
    qualifyingChildren: { type: 'enum', options: ['1', '2', '3', '4'], default: '1' },
    stayDuration: { type: 'enum', options: ['full', 'half', 'short', 'extended'], default: 'full' },
    daysPerMonth: { type: 'int', min: 1, max: 23, default: 20 },
    singleParentTax: { type: 'enum', options: ['0', '1'], default: '0' },
    municipalSurtaxTenths: { type: 'int', min: 0, max: 90, default: 0 }
  });
  const sample = {
    rulePeriod: 'jan',
    jointTaxableIncomeCents: 7000000,
    qualifyingChildren: '2',
    stayDuration: 'half',
    daysPerMonth: 16,
    singleParentTax: '0',
    municipalSurtaxTenths: 70
  };
  const v2 = schema.runtimeToV2(sample);
  assert.equal(schema.isValidV2(v2), true, 'runtimeToV2 must pass isValidV2');
  assert.deepEqual(schema.v2ToRuntime(v2), sample);

  // Verify opt-in save/reload and delayed-write opt-out race with per-generation gated adapters
  const backing = new Map();
  let optedIn = true;
  let gen = 1;
  const makeCtrl = ctrlGen => CK.createRevisionSafeStorage({
    appId: 'be-kinderopvang',
    defaultState: schema.defaultV2,
    validateV2: schema.isValidV2,
    transformV1ToV2: schema.transformV1ToV2,
    projectV2ToV1: schema.projectV2ToV1,
    adapter: {
      get: k => (optedIn && ctrlGen === gen ? (backing.get(k) ?? null) : null),
      set: (k, v) => {
        if (!optedIn || ctrlGen !== gen) return false;
        backing.set(k, v);
        return true;
      },
      remove: k => {
        if (ctrlGen !== gen) return false;
        backing.delete(k);
        return true;
      }
    }
  });
  let ctrl = makeCtrl(gen);
  const saved = await ctrl.saveAsync(v2);
  assert.equal(saved.saved, true);
  assert.ok(backing.has('be-kinderopvang.state.v2'));
  const reloaded = ctrl.load();
  assert.equal(reloaded.status, 'loaded-v2');
  assert.deepEqual(schema.v2ToRuntime(reloaded.state), sample);

  // Simulate opt-out & clear while a stale write attempts to commit
  optedIn = false;
  gen += 1;
  backing.clear();
  const staleRes = await ctrl.saveAsync(v2);
  assert.equal(staleRes.saved, false);
  assert.equal(backing.size, 0, 'Delayed write after opt-out must NEVER resurrect storage keys');

  // P1-01 regression: rapid ON -> OFF -> ON -> await must preserve new generation's opt-in & state.v2
  optedIn = true;
  gen += 1;
  const gen1 = gen;
  ctrl = makeCtrl(gen1);
  backing.set('be-kinderopvang.storageOptIn', '1');
  const p1 = ctrl.saveAsync(v2).then(() => {
    if (gen1 !== gen || !optedIn) return;
  });
  // Rapid OFF then ON before p1 resolves
  optedIn = false;
  gen += 1;
  backing.clear();
  optedIn = true;
  gen += 1;
  const gen3 = gen;
  ctrl = makeCtrl(gen3);
  backing.set('be-kinderopvang.storageOptIn', '1');
  const p3 = ctrl.saveAsync(v2).then(res => {
    if (gen3 !== gen || !optedIn) return;
    assert.equal(res.saved, true);
  });
  await Promise.all([p1, p3]);
  assert.equal(backing.get('be-kinderopvang.storageOptIn'), '1', 'New generation opt-in flag must survive');
  assert.ok(backing.has('be-kinderopvang.state.v2'), 'New generation state.v2 must survive stale .then()');
});

test('strict v1.1.0 guardrails: plain objects, unknown/Symbol/non-enum/undefined, conflicting dates & fields, exact BigInt formatters', () => {
  for (const badVal of ['5000000', '50000.00', ['5000000'], 500.5, null, true, NaN, -1, 100000001]) {
    const r = computeBeKinderopvang({ jointTaxableIncomeCents: badVal });
    assert.equal(r.ok, false);
    assert.equal(r.actionsAllowed, false);
  }
  assert.equal(computeBeKinderopvang({ jointTaxableIncomeEur: '50000.00', jointTaxableIncomeCents: 5000000 }).ok, false);
  assert.equal(computeBeKinderopvang({ municipalSurtaxPct: '7.0', municipalSurtaxTenths: 70 }).ok, false);
  assert.equal(computeBeKinderopvang({ evaluationDate: '2026-10-15' }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeBeKinderopvang({ evaluationDate: '2026-10-15' }, { evaluationDate: '2026-10-15' }).ok, true);
  assert.equal(computeBeKinderopvang({}, { evaluationDate: '2027-01-01' }).ok, false);
  assert.equal(computeBeKinderopvang({}, { evaluationDate: '2025-12-31' }).ok, false);

  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeBeKinderopvang(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeBeKinderopvang({ evaluationDate: undefined }).ok, false);
  assert.equal(computeBeKinderopvang({}, { bogus: 1 }).ok, false);

  const nonEnum = {};
  Object.defineProperty(nonEnum, 'stayDuration', { value: 'full', enumerable: false });
  assert.equal(computeBeKinderopvang(nonEnum).ok, false);
  assert.throws(() => normalizeStateRuntime(nonEnum), TypeError);
  assert.throws(() => normalizeStateRuntime({ [Symbol('x')]: 1 }), TypeError);

  assert.equal(fmtEur(11.935, 'en'), '€11.94');
  assert.equal(fmtEur(11.935, 'nl-BE'), '€\u00a011,94');
  assert.equal(fmtSignedEur(10.5, 'en'), '+€10.50');
  assert.equal(fmtEurCents(9007199254740991n, 'en'), '€90,071,992,547,409.91');
  assert.equal(fmtSignedEurCents(-668, 'en'), '−€6.68');
  assert.equal(fmtPctBps(6202, 'nl-BE'), '62,0%');
  assert.equal(formatCentsForInput(5000000), '50000.00');
  assert.equal(formatTenthsForInput(70), '7.0');
  assert.equal(parseEurCentsStrict('50000,00'), 5000000);
  assert.equal(parseTenthsStrict('7,5'), 75);
  assert.equal(parseIntStrict('20'), 20);
});

test('strict scenario hash parsing, roundtrip, and empty-# recovery', () => {
  const encoded = encodeScenarioHash({
    rulePeriod: 'jan',
    jointTaxableIncomeCents: 7000000,
    qualifyingChildren: '2',
    stayDuration: 'half',
    daysPerMonth: 16,
    singleParentTax: '0',
    municipalSurtaxTenths: 70
  });
  const parsed = parseScenarioHash(encoded);
  assert.equal(parsed.rulePeriod, 'jan');
  assert.equal(parsed.jointTaxableIncomeCents, 7000000);
  assert.equal(parsed.qualifyingChildren, '2');
  assert.equal(parsed.stayDuration, 'half');
  assert.equal(parsed.daysPerMonth, 16);
  assert.equal(parsed.municipalSurtaxTenths, 70);

  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');
  for (const badHash of ['#?rp=oct', '#rp=oct&&ch=1', '#rp=oct&rp=jan', '#unknown=1', '#inc=-10', '#dm=25', '#%ZZ=1']) {
    assert.equal(parseScenarioHashStatus(badHash).status, 'invalid', badHash);
  }
});

test('LAW_META & Europe/Brussels reviewDue timezone boundary', () => {
  assert.equal(LAW_META.region, 'BE');
  assert.equal(LAW_META.taxYear, 2026);
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.equal(isLawReviewDue(new Date('2026-12-31T22:59:59Z')), false); // 23:59:59 CET
  assert.equal(isLawReviewDue(new Date('2026-12-31T23:00:00Z')), true);  // 00:00:00 CET 2027-01-01
});

test('directory-names, preview allowlist, offlineHTML, and fixedHTML', () => {
  const dirNames = JSON.parse(read('tools/directory-names.json'));
  assert.doesNotThrow(() => validateDirectoryNames(dirNames));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('.env'), false);
  const off = offlineHTML();
  assert.ok(off.includes('BeKinderopvangCalc'));
  const verMatch = read('version.js').match(/const RELEASE = '(v\d{3,})';/);
  assert.ok(verMatch);
  const fix = fixedHTML(off, verMatch[1], read('LICENSE'));
  assert.ok(fix.includes(verMatch[1]));
});
