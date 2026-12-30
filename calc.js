'use strict';

// Single-source-of-truth adapter delegating all Belgium Flanders 2026 Income-Related Childcare
// (Inkomenstarief / IKT) & Federal Childcare Tax Reduction (WIB 92 Art. 145^35) exact BigInt
// euro-cent calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const BeKinderopvangCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const OCT_P = DESCRIPTOR.params.be2026Oct;
const JAN_P = DESCRIPTOR.params.be2026Jan;

const LAW_META = Object.freeze({
  region: 'BE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('nl-BE', {
      timeZone: LAW_META.timeZone || 'Europe/Brussels',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_INCOME_CENTS = Number(OCT_P.maxIncomeCents); // 100000000 (€1,000,000.00)
const MIN_DAYS_PER_MONTH = Number(OCT_P.minDaysPerMonth); // 1
const MAX_DAYS_PER_MONTH = Number(OCT_P.maxDaysPerMonth); // 23
const MAX_MUNICIPAL_TENTHS = Number(OCT_P.maxMunicipalTenths); // 90 (9.0%)
const FED_DAILY_CAP_CENTS = Number(OCT_P.fedDailyCapCents); // 1730 (€17.30)

const VALID_RULE_PERIODS = Object.freeze(['oct', 'jan']);
const VALID_CHILDREN = Object.freeze(['1', '2', '3', '4']);
const VALID_STAY_DURATIONS = Object.freeze(['full', 'half', 'short', 'extended']);
const VALID_SINGLE_PARENT = Object.freeze(['0', '1']);

const DEFAULT_EVAL_DATE_OCT = '2026-10-15';
const DEFAULT_EVAL_DATE_JAN = '2026-06-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'rulePeriod',
  'jointTaxableIncomeCents',
  'qualifyingChildren',
  'stayDuration',
  'daysPerMonth',
  'singleParentTax',
  'municipalSurtaxTenths'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'jointTaxableIncomeEur',
  'daysPerMonth',
  'municipalSurtaxPct'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  'rulePeriod',
  'jointTaxableIncomeEur',
  'jointTaxableIncomeCents',
  'qualifyingChildren',
  'stayDuration',
  'daysPerMonth',
  'singleParentTax',
  'municipalSurtaxPct',
  'municipalSurtaxTenths',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze([
  'evaluationDate',
  'now'
]);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'rp', 'inc', 'ch', 'st', 'dm', 'sp', 'ms'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  rulePeriod: 'oct',
  jointTaxableIncomeCents: 5000000,
  qualifyingChildren: '1',
  stayDuration: 'full',
  daysPerMonth: 20,
  singleParentTax: '0',
  municipalSurtaxTenths: 0
});

const SCENARIO_PRESETS = Object.freeze({
  midIncomeFullDay: DEFAULT_STATE,
  lowIncomeSingle: Object.freeze({
    rulePeriod: 'oct',
    jointTaxableIncomeCents: 2200000,
    qualifyingChildren: '1',
    stayDuration: 'full',
    daysPerMonth: 20,
    singleParentTax: '1',
    municipalSurtaxTenths: 0
  }),
  twoChildrenKindkorting: Object.freeze({
    rulePeriod: 'oct',
    jointTaxableIncomeCents: 7000000,
    qualifyingChildren: '2',
    stayDuration: 'full',
    daysPerMonth: 20,
    singleParentTax: '0',
    municipalSurtaxTenths: 0
  }),
  highIncomeMaxCap: Object.freeze({
    rulePeriod: 'oct',
    jointTaxableIncomeCents: 14000000,
    qualifyingChildren: '1',
    stayDuration: 'full',
    daysPerMonth: 20,
    singleParentTax: '0',
    municipalSurtaxTenths: 70
  })
});

function fmtEurCents(cents, lang = 'nl-BE') {
  const isNl = lang === 'nl-BE';
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: isNl ? ',' : '.',
    group: isNl ? '.' : ',',
    symbol: '€',
    symbolPosition: 'prefix',
    space: isNl ? '\u00a0' : '',
    signed: false
  });
}

function fmtSignedEurCents(cents, lang = 'nl-BE') {
  const isNl = lang === 'nl-BE';
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: isNl ? ',' : '.',
    group: isNl ? '.' : ',',
    symbol: '€',
    symbolPosition: 'prefix',
    space: isNl ? '\u00a0' : '',
    signed: true
  });
}

function fmtEur(major, lang = 'nl-BE') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtEurCents(minor, lang);
}

function fmtSignedEur(major, lang = 'nl-BE') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtSignedEurCents(minor, lang);
}

function fmtPctBps(bps, lang = 'nl-BE') {
  const n = typeof bps === 'bigint' ? Number(bps) : bps;
  if (!Number.isSafeInteger(n)) throw new RangeError('bps must be a safe integer');
  const abs = Math.abs(n);
  const whole = Math.floor(abs / 100);
  const tenths = Math.floor((abs % 100 + 5) / 10);
  const adjWhole = tenths === 10 ? whole + 1 : whole;
  const adjTenths = tenths === 10 ? 0 : tenths;
  const sign = n < 0 ? '−' : '';
  const dec = lang === 'nl-BE' ? ',' : '.';
  return `${sign}${adjWhole}${dec}${adjTenths}%`;
}

function formatCentsForInput(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function formatTenthsForInput(tenths) {
  return CK.formatMinorCurrencyBigInt(tenths, {
    digits: 1,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function parseEurCentsStrict(raw, { min = 0, max = MAX_INCOME_CENTS } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseTenthsStrict(raw, { min = 0, max = MAX_MUNICIPAL_TENTHS } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 1,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseIntStrict(raw, { min = MIN_DAYS_PER_MONTH, max = MAX_DAYS_PER_MONTH } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(input = {}) {
  CK.assertPlainObjectKeys(input, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const merged = { ...DEFAULT_STATE, ...input };
  if (!VALID_RULE_PERIODS.includes(merged.rulePeriod)) throw new RangeError(`Invalid rulePeriod: ${merged.rulePeriod}`);
  if (!VALID_CHILDREN.includes(merged.qualifyingChildren)) throw new RangeError(`Invalid qualifyingChildren: ${merged.qualifyingChildren}`);
  if (!VALID_STAY_DURATIONS.includes(merged.stayDuration)) throw new RangeError(`Invalid stayDuration: ${merged.stayDuration}`);
  if (!VALID_SINGLE_PARENT.includes(merged.singleParentTax)) throw new RangeError(`Invalid singleParentTax: ${merged.singleParentTax}`);

  assertSafeIntInRange(merged.jointTaxableIncomeCents, 0, MAX_INCOME_CENTS, 'jointTaxableIncomeCents');
  assertSafeIntInRange(merged.daysPerMonth, MIN_DAYS_PER_MONTH, MAX_DAYS_PER_MONTH, 'daysPerMonth');
  assertSafeIntInRange(merged.municipalSurtaxTenths, 0, MAX_MUNICIPAL_TENTHS, 'municipalSurtaxTenths');

  return Object.freeze({
    rulePeriod: merged.rulePeriod,
    jointTaxableIncomeCents: merged.jointTaxableIncomeCents,
    qualifyingChildren: merged.qualifyingChildren,
    stayDuration: merged.stayDuration,
    daysPerMonth: merged.daysPerMonth,
    singleParentTax: merged.singleParentTax,
    municipalSurtaxTenths: merged.municipalSurtaxTenths
  });
}

function encodeScenarioHash(stateInput) {
  const s = normalizeStateRuntime(stateInput);
  const parts = [
    `rp=${encodeURIComponent(s.rulePeriod)}`,
    `inc=${encodeURIComponent(formatCentsForInput(s.jointTaxableIncomeCents))}`,
    `ch=${encodeURIComponent(s.qualifyingChildren)}`,
    `st=${encodeURIComponent(s.stayDuration)}`,
    `dm=${encodeURIComponent(String(s.daysPerMonth))}`,
    `sp=${encodeURIComponent(s.singleParentTax)}`,
    `ms=${encodeURIComponent(formatTenthsForInput(s.municipalSurtaxTenths))}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') {
    return { status: 'empty', state: null, reason: null };
  }
  if (parsed.status !== 'valid') {
    return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };
  }
  const p = parsed.params;
  const next = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(p, 'rp')) {
    if (!VALID_RULE_PERIODS.includes(p.rp)) return { status: 'invalid', state: null, reason: 'invalid-rule-period' };
    next.rulePeriod = p.rp;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'inc')) {
    const v = parseEurCentsStrict(p.inc, { min: 0, max: MAX_INCOME_CENTS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-income' };
    next.jointTaxableIncomeCents = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'ch')) {
    if (!VALID_CHILDREN.includes(p.ch)) return { status: 'invalid', state: null, reason: 'invalid-children' };
    next.qualifyingChildren = p.ch;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'st')) {
    if (!VALID_STAY_DURATIONS.includes(p.st)) return { status: 'invalid', state: null, reason: 'invalid-stay-duration' };
    next.stayDuration = p.st;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'dm')) {
    const v = parseIntStrict(p.dm, { min: MIN_DAYS_PER_MONTH, max: MAX_DAYS_PER_MONTH });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-days-per-month' };
    next.daysPerMonth = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'sp')) {
    if (!VALID_SINGLE_PARENT.includes(p.sp)) return { status: 'invalid', state: null, reason: 'invalid-single-parent' };
    next.singleParentTax = p.sp;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'ms')) {
    const v = parseTenthsStrict(p.ms, { min: 0, max: MAX_MUNICIPAL_TENTHS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-municipal-surtax' };
    next.municipalSurtaxTenths = v;
  }
  return { status: 'valid', state: Object.freeze(next), reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function makeFail(errorField, reason) {
  return Object.freeze({
    ok: false,
    actionsAllowed: false,
    errorField,
    reason,
    snapshot: null
  });
}

function divRoundHalfUpBig(num, den) {
  return (num * 2n + den) / (2n * den);
}

function computeBeKinderopvang(rawInput = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(rawInput, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return makeFail('input', err.message);
  }

  const hasIncEur = Object.prototype.hasOwnProperty.call(rawInput, 'jointTaxableIncomeEur');
  const hasIncCents = Object.prototype.hasOwnProperty.call(rawInput, 'jointTaxableIncomeCents');
  if (hasIncEur && hasIncCents) {
    return makeFail('jointTaxableIncomeEur', 'conflicting-income-fields');
  }

  const hasMuniPct = Object.prototype.hasOwnProperty.call(rawInput, 'municipalSurtaxPct');
  const hasMuniTenths = Object.prototype.hasOwnProperty.call(rawInput, 'municipalSurtaxTenths');
  if (hasMuniPct && hasMuniTenths) {
    return makeFail('municipalSurtaxPct', 'conflicting-municipal-fields');
  }

  let rulePeriod = DEFAULT_STATE.rulePeriod;
  const hasExplicitRulePeriod = Object.prototype.hasOwnProperty.call(rawInput, 'rulePeriod');
  if (hasExplicitRulePeriod) {
    if (!VALID_RULE_PERIODS.includes(rawInput.rulePeriod)) {
      return makeFail('rulePeriod', 'invalid-rule-period');
    }
    rulePeriod = rawInput.rulePeriod;
  }

  const fallbackDate = rulePeriod === 'jan' ? DEFAULT_EVAL_DATE_JAN : DEFAULT_EVAL_DATE_OCT;
  const hasExplicitEvalDate = rawInput.evaluationDate !== undefined || options.evaluationDate !== undefined;
  const dateRes = CK.resolveEvaluationDateStrict(rawInput.evaluationDate, options.evaluationDate, fallbackDate);
  if (!dateRes.ok) {
    return makeFail('evaluationDate', dateRes.reason);
  }
  const evalDate = dateRes.date;

  if (hasExplicitRulePeriod && hasExplicitEvalDate) {
    const expectedPeriod = evalDate >= '2026-10-01' && evalDate < '2027-01-01'
      ? 'oct'
      : (evalDate >= '2026-01-01' && evalDate < '2026-10-01' ? 'jan' : null);
    if (expectedPeriod && expectedPeriod !== rulePeriod) {
      return makeFail('rulePeriod', 'period-date-mismatch');
    }
  }

  let incomeStr = formatCentsForInput(DEFAULT_STATE.jointTaxableIncomeCents);
  if (hasIncCents) {
    const v = rawInput.jointTaxableIncomeCents;
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > MAX_INCOME_CENTS) {
      return makeFail('jointTaxableIncomeCents', 'invalid-income-cents');
    }
    incomeStr = formatCentsForInput(v);
  } else if (hasIncEur) {
    if (typeof rawInput.jointTaxableIncomeEur !== 'string') {
      return makeFail('jointTaxableIncomeEur', 'invalid-income-string');
    }
    const v = parseEurCentsStrict(rawInput.jointTaxableIncomeEur, { min: 0, max: MAX_INCOME_CENTS });
    if (v === null) return makeFail('jointTaxableIncomeEur', 'invalid-income');
    incomeStr = formatCentsForInput(v);
  }

  let muniStr = formatTenthsForInput(DEFAULT_STATE.municipalSurtaxTenths);
  if (hasMuniTenths) {
    const v = rawInput.municipalSurtaxTenths;
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > MAX_MUNICIPAL_TENTHS) {
      return makeFail('municipalSurtaxTenths', 'invalid-municipal-tenths');
    }
    muniStr = formatTenthsForInput(v);
  } else if (hasMuniPct) {
    if (typeof rawInput.municipalSurtaxPct !== 'string') {
      return makeFail('municipalSurtaxPct', 'invalid-municipal-string');
    }
    const v = parseTenthsStrict(rawInput.municipalSurtaxPct, { min: 0, max: MAX_MUNICIPAL_TENTHS });
    if (v === null) return makeFail('municipalSurtaxPct', 'invalid-municipal');
    muniStr = formatTenthsForInput(v);
  }

  let daysStr = String(DEFAULT_STATE.daysPerMonth);
  if (Object.prototype.hasOwnProperty.call(rawInput, 'daysPerMonth')) {
    const v = parseIntStrict(rawInput.daysPerMonth, { min: MIN_DAYS_PER_MONTH, max: MAX_DAYS_PER_MONTH });
    if (v === null) return makeFail('daysPerMonth', 'invalid-days-per-month');
    daysStr = String(v);
  }

  const qualifyingChildren = Object.prototype.hasOwnProperty.call(rawInput, 'qualifyingChildren')
    ? rawInput.qualifyingChildren
    : DEFAULT_STATE.qualifyingChildren;
  if (!VALID_CHILDREN.includes(qualifyingChildren)) {
    return makeFail('qualifyingChildren', 'invalid-children');
  }

  const stayDuration = Object.prototype.hasOwnProperty.call(rawInput, 'stayDuration')
    ? rawInput.stayDuration
    : DEFAULT_STATE.stayDuration;
  if (!VALID_STAY_DURATIONS.includes(stayDuration)) {
    return makeFail('stayDuration', 'invalid-stay-duration');
  }

  const singleParentTax = Object.prototype.hasOwnProperty.call(rawInput, 'singleParentTax')
    ? rawInput.singleParentTax
    : DEFAULT_STATE.singleParentTax;
  if (!VALID_SINGLE_PARENT.includes(singleParentTax)) {
    return makeFail('singleParentTax', 'invalid-single-parent');
  }

  const engineInput = {
    jointTaxableIncomeEur: incomeStr,
    qualifyingChildren,
    stayDuration,
    daysPerMonth: daysStr,
    singleParentTax,
    municipalSurtaxPct: muniStr
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return makeFail(res.errorField || 'input', res.reason || 'evaluation-failed');
  }

  // Compute exact 2026 calendar-year split (9 months Jan-Sep + 3 months Oct-Dec) on combined annual qualifying expense
  const janRes = kitEngine.evaluate(engineInput, { evaluationDate: DEFAULT_EVAL_DATE_JAN });
  const octRes = kitEngine.evaluate(engineInput, { evaluationDate: DEFAULT_EVAL_DATE_OCT });
  const jo = janRes.snapshot.outputs;
  const oo = octRes.snapshot.outputs;
  const daysBig = BigInt(daysStr);
  const incomeBig = BigInt(parseEurCentsStrict(incomeStr, { min: 0, max: MAX_INCOME_CENTS }));
  const muniBig = BigInt(parseTenthsStrict(muniStr, { min: 0, max: MAX_MUNICIPAL_TENTHS }));
  const splitGrossAnnualBig = jo.grossMonthlyCents * 9n + oo.grossMonthlyCents * 3n;
  const splitQualifyingAnnualBig = jo.eligibleDailyCents * daysBig * 9n + oo.eligibleDailyCents * daysBig * 3n;
  const splitBaseFedAnnualBig = divRoundHalfUpBig(splitQualifyingAnnualBig * 45n, 100n);
  let splitEnhancedAnnualBig = 0n;
  if (oo.spEnhancedEligible) {
    if (incomeBig <= 1972000n) {
      splitEnhancedAnnualBig = divRoundHalfUpBig(splitQualifyingAnnualBig * 30n, 100n);
    } else {
      splitEnhancedAnnualBig = divRoundHalfUpBig(splitQualifyingAnnualBig * 30n * (2499000n - incomeBig), 100n * 527000n);
    }
  }
  const splitMuniAnnualBig = divRoundHalfUpBig(splitBaseFedAnnualBig * muniBig, 1000n);
  const splitTaxSavingAnnualBig = splitBaseFedAnnualBig + splitEnhancedAnnualBig + splitMuniAnnualBig;
  const splitNetAnnualBig = splitGrossAnnualBig - splitTaxSavingAnnualBig;

  const o = res.snapshot.outputs;
  const p = res.snapshot.ruleSetId === 'be-ikt-2026-jan' ? JAN_P : OCT_P;
  const num = v => (typeof v === 'bigint' ? Number(v) : v);

  return Object.freeze({
    ok: true,
    actionsAllowed: true,
    errorField: null,
    reason: null,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    snapshot: res.snapshot,
    minTariffCents: Number(p.minTariffCents),
    maxTariffCents: Number(p.maxTariffCents),
    kindkortingPerChildCents: Number(p.kindkortingPerChildCents),
    baseFullDayCents: num(o.baseFullDayCents),
    lowIncomeDiscountPct: num(o.lowIncomeDiscountPct),
    afterLowIncomeCents: num(o.afterLowIncomeCents),
    kindkortingCents: num(o.kindkortingCents),
    fullDayTariffCents: num(o.fullDayTariffCents),
    durationPct: num(o.durationPct),
    grossDailyCents: num(o.grossDailyCents),
    grossMonthlyCents: num(o.grossMonthlyCents),
    grossAnnualCents: num(o.grossAnnualCents),
    eligibleDailyCents: num(o.eligibleDailyCents),
    eligibleAnnualCents: num(o.eligibleAnnualCents),
    baseFedAnnualCents: num(o.baseFedAnnualCents),
    spEnhancedEligible: Boolean(o.spEnhancedEligible),
    enhancedSupplementAnnualCents: num(o.enhancedSupplementAnnualCents),
    municipalSavingAnnualCents: num(o.municipalSavingAnnualCents),
    totalTaxSavingAnnualCents: num(o.totalTaxSavingAnnualCents),
    monthlyTaxSavingCents: num(o.monthlyTaxSavingCents),
    netMonthlyCents: num(o.netMonthlyCents),
    netAnnualCents: num(o.netAnnualCents),
    effectiveNetDailyCents: num(o.effectiveNetDailyCents),
    effectiveSubsidyBps: num(o.effectiveSubsidyBps),
    fedEffectiveRateBps: num(o.fedEffectiveRateBps),
    janGrossDailyCents: num(jo.grossDailyCents),
    octGrossDailyCents: num(oo.grossDailyCents),
    splitGrossAnnualCents: Number(splitGrossAnnualBig),
    splitTaxSavingAnnualCents: Number(splitTaxSavingAnnualBig),
    splitNetAnnualCents: Number(splitNetAnnualBig)
  });
}

function evaluateRuntimeWithDrafts(stateInput = {}, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(stateInput, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return makeFail('input', err.message);
  }

  let s;
  try {
    s = normalizeStateRuntime(stateInput);
  } catch (err) {
    return makeFail('state', err.message);
  }

  const input = {
    rulePeriod: s.rulePeriod,
    qualifyingChildren: s.qualifyingChildren,
    stayDuration: s.stayDuration,
    singleParentTax: s.singleParentTax
  };

  if (Object.prototype.hasOwnProperty.call(drafts, 'jointTaxableIncomeEur')) {
    input.jointTaxableIncomeEur = drafts.jointTaxableIncomeEur;
  } else {
    input.jointTaxableIncomeCents = s.jointTaxableIncomeCents;
  }

  if (Object.prototype.hasOwnProperty.call(drafts, 'daysPerMonth')) {
    input.daysPerMonth = drafts.daysPerMonth;
  } else {
    input.daysPerMonth = s.daysPerMonth;
  }

  if (Object.prototype.hasOwnProperty.call(drafts, 'municipalSurtaxPct')) {
    input.municipalSurtaxPct = drafts.municipalSurtaxPct;
  } else {
    input.municipalSurtaxTenths = s.municipalSurtaxTenths;
  }

  return computeBeKinderopvang(input, options);
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  MAX_INCOME_CENTS,
  MIN_DAYS_PER_MONTH,
  MAX_DAYS_PER_MONTH,
  MAX_MUNICIPAL_TENTHS,
  FED_DAILY_CAP_CENTS,
  VALID_RULE_PERIODS,
  VALID_CHILDREN,
  VALID_STAY_DURATIONS,
  VALID_SINGLE_PARENT,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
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
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeBeKinderopvang,
  evaluateRuntimeWithDrafts
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = BeKinderopvangCalc;
}
