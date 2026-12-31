'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof BeKinderopvangCalc !== 'undefined' ? BeKinderopvangCalc : null);

if (!calcMod) {
  throw new Error('BeKinderopvangCalc (calc.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const APP_ID = 'be-kinderopvang';
  const OPT_IN_KEY = `${APP_ID}.storageOptIn`;
  const LANG_KEY = `${APP_ID}.language`;

  // R266 guardrail: EVERY derived output node (including #traceRuleVal) retracts to '—' on invalid state/draft/hash.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroNetOut', 'heroSubOut',
    'barGrossVal', 'barFedVal', 'barMuniVal', 'barNetVal',
    'dailyGrossOut', 'dailyGrossSub',
    'monthlyTaxOut', 'monthlyTaxSub',
    'annualNetOut', 'annualNetSub',
    'splitNetOut', 'splitNetSub',
    'detailBaseOut', 'detailKindOut', 'detailFedOut', 'detailSplitOut',
    'traceRuleVal'
  ]);

  function safeStorageNormalize(raw) {
    const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const validInt = (v, min, max, fb) =>
      typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max ? v : fb;
    return {
      rulePeriod: VALID_RULE_PERIODS.includes(obj.rulePeriod) ? obj.rulePeriod : DEFAULT_STATE.rulePeriod,
      jointTaxableIncomeCents: validInt(obj.jointTaxableIncomeCents, 0, MAX_INCOME_CENTS, DEFAULT_STATE.jointTaxableIncomeCents),
      qualifyingChildren: VALID_CHILDREN.includes(obj.qualifyingChildren) ? obj.qualifyingChildren : DEFAULT_STATE.qualifyingChildren,
      stayDuration: VALID_STAY_DURATIONS.includes(obj.stayDuration) ? obj.stayDuration : DEFAULT_STATE.stayDuration,
      daysPerMonth: validInt(obj.daysPerMonth, MIN_DAYS_PER_MONTH, MAX_DAYS_PER_MONTH, DEFAULT_STATE.daysPerMonth),
      singleParentTax: VALID_SINGLE_PARENT.includes(obj.singleParentTax) ? obj.singleParentTax : DEFAULT_STATE.singleParentTax,
      municipalSurtaxTenths: validInt(obj.municipalSurtaxTenths, 0, MAX_MUNICIPAL_TENTHS, DEFAULT_STATE.municipalSurtaxTenths)
    };
  }

  const stateSchema = CalculatorKit.createStrictStateSchema({
    rulePeriod: { type: 'enum', options: [...VALID_RULE_PERIODS], default: DEFAULT_STATE.rulePeriod },
    jointTaxableIncomeCents: { type: 'int', min: 0, max: MAX_INCOME_CENTS, default: DEFAULT_STATE.jointTaxableIncomeCents, v2String: true },
    qualifyingChildren: { type: 'enum', options: [...VALID_CHILDREN], default: DEFAULT_STATE.qualifyingChildren },
    stayDuration: { type: 'enum', options: [...VALID_STAY_DURATIONS], default: DEFAULT_STATE.stayDuration },
    daysPerMonth: { type: 'int', min: MIN_DAYS_PER_MONTH, max: MAX_DAYS_PER_MONTH, default: DEFAULT_STATE.daysPerMonth },
    singleParentTax: { type: 'enum', options: [...VALID_SINGLE_PARENT], default: DEFAULT_STATE.singleParentTax },
    municipalSurtaxTenths: { type: 'int', min: 0, max: MAX_MUNICIPAL_TENTHS, default: DEFAULT_STATE.municipalSurtaxTenths }
  }, {
    normalizeState: safeStorageNormalize
  });

  // Strict opt-in storage with generation fence: NEVER write to localStorage unless opted in,
  // and drop any queued async Web Locks write from a previous opt-in generation after opt-out/clear.
  function readStorageOptIn() {
    try { return localStorage.getItem(OPT_IN_KEY) === '1'; } catch { return false; }
  }
  let storageOptIn = readStorageOptIn();
  let storageGeneration = 0;

  const baseAdapter = CalculatorKit.createBrowserStorageAdapter();
  function createStorageCtrl(ctrlGen) {
    const gatedAdapter = {
      get(key) {
        return storageOptIn && ctrlGen === storageGeneration ? baseAdapter.get(key) : null;
      },
      set(key, val) {
        if (!storageOptIn || ctrlGen !== storageGeneration) return false;
        return baseAdapter.set(key, val);
      },
      remove(key) {
        if (ctrlGen !== storageGeneration) return false;
        return baseAdapter.remove(key);
      }
    };
    return CalculatorKit.createRevisionSafeStorage({
      appId: APP_ID,
      defaultState: stateSchema.defaultV2,
      validateV2: stateSchema.isValidV2,
      transformV1ToV2: stateSchema.transformV1ToV2,
      projectV2ToV1: stateSchema.projectV2ToV1,
      adapter: gatedAdapter
    });
  }

  let storageCtrl = createStorageCtrl(storageGeneration);

  function clearAllStorageKeys() {
    try {
      for (const k of [
        OPT_IN_KEY,
        LANG_KEY,
        `${APP_ID}.state.v1`,
        `${APP_ID}.state.v2`,
        `${APP_ID}.state.v2.lock`,
        `${APP_ID}.state.v2.mirror`
      ]) {
        localStorage.removeItem(k);
      }
    } catch {}
  }

  // Language state (read-only unless opted in)
  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  if (!langChoice && storageOptIn) {
    try { langChoice = matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  }
  function getLang() {
    return langChoice || detectLanguage(navigator.languages, navigator.language);
  }

  const languageSel = el('language');
  if (languageSel) {
    languageSel.replaceChildren();
    languageSel.add(new Option('', 'auto'));
    for (const [code, t] of Object.entries(messages)) {
      languageSel.add(new Option(t.name, code));
    }
  }

  if (el('version') && typeof RELEASE === 'string') {
    el('version').textContent = RELEASE;
  }

  // Initial state: hash > opted-in storage > DEFAULT_STATE (never writes on boot)
  let activeHashError = null;
  let initialState = { ...DEFAULT_STATE };
  if (storageOptIn) {
    const loaded = storageCtrl.load();
    if (loaded.status === 'corrupted' || loaded.status === 'newer-schema') {
      const sb = el('storageBanner');
      if (sb) sb.hidden = false;
    } else if (loaded.state) {
      initialState = stateSchema.v2ToRuntime(loaded.state);
    }
  }

  const initHashStatus = parseScenarioHashStatus(location.hash);
  if (initHashStatus.status === 'invalid') {
    activeHashError = initHashStatus.reason || 'invalid-hash';
  } else if (initHashStatus.status === 'valid') {
    initialState = { ...initHashStatus.state };
  }

  let state = { ...initialState };
  let drafts = {};
  let includeScenarioInShare = false;
  let lastValidResult = null;

  const historyStack = CalculatorKit.createHistoryStack({ limit: 50, initial: state });

  let toastTimer = 0;
  function showToast(msg, durationMs = 2000) {
    const toast = el('toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = String(msg ?? '');
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, durationMs);
  }

  function persistIfOptedIn() {
    if (!storageOptIn) return;
    const gen = storageGeneration;
    const ctrl = storageCtrl;
    const v2 = stateSchema.runtimeToV2(state);
    return ctrl.saveAsync(v2).then(res => {
      if (gen !== storageGeneration || !storageOptIn) return;
      if (res && !res.saved && res.conflict) {
        const sb = el('storageBanner');
        if (sb) sb.hidden = false;
      }
    });
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['midIncomeFullDay', 'presetMidBtn'],
    ['lowIncomeSingle', 'presetLowSingleBtn'],
    ['twoChildrenKindkorting', 'presetTwoKidsBtn'],
    ['highIncomeMaxCap', 'presetHighMaxBtn']
  ];

  function statesMatch(a, b) {
    return a.rulePeriod === b.rulePeriod &&
      a.jointTaxableIncomeCents === b.jointTaxableIncomeCents &&
      a.qualifyingChildren === b.qualifyingChildren &&
      a.stayDuration === b.stayDuration &&
      a.daysPerMonth === b.daysPerMonth &&
      a.singleParentTax === b.singleParentTax &&
      a.municipalSurtaxTenths === b.municipalSurtaxTenths;
  }

  function translateStatic() {
    const lang = getLang();
    const t = messages[lang] || messages['nl-BE'];
    document.documentElement.lang = lang;
    if (languageSel) {
      languageSel.options[0].textContent = t.auto;
      languageSel.value = langChoice || 'auto';
    }
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (Object.prototype.hasOwnProperty.call(t, key)) {
        node.textContent = t[key];
      }
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: APP_ID, v: ver, lang });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
  }

  function syncTextInputs() {
    const incIn = el('incomeIn');
    if (incIn && !Object.prototype.hasOwnProperty.call(drafts, 'jointTaxableIncomeEur') && document.activeElement !== incIn) {
      incIn.value = formatCentsForInput(state.jointTaxableIncomeCents);
    }
    const daysIn = el('daysIn');
    if (daysIn && !Object.prototype.hasOwnProperty.call(drafts, 'daysPerMonth') && document.activeElement !== daysIn) {
      daysIn.value = String(state.daysPerMonth);
    }
    const muniIn = el('municipalIn');
    if (muniIn && !Object.prototype.hasOwnProperty.call(drafts, 'municipalSurtaxPct') && document.activeElement !== muniIn) {
      muniIn.value = formatTenthsForInput(state.municipalSurtaxTenths);
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    CalculatorKit.retractDerivedOutputs(DERIVED_OUTPUT_IDS, { placeholder: '—', doc: document });
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = getLang() === 'nl-BE' ? 'Ongeldige invoer' : 'Invalid input';
      pill.dataset.status = 'error';
    }
    for (const id of ['barGrossFill', 'barFedFill', 'barMuniFill', 'barNetFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function render() {
    translateStatic();
    const lang = getLang();
    const t = messages[lang] || messages['nl-BE'];
    const isNl = lang === 'nl-BE';

    const lawBanner = el('lawReview');
    if (lawBanner) lawBanner.hidden = !isLawReviewDue(new Date());

    const optInBox = el('saveInputsOptIn');
    if (optInBox) optInBox.checked = storageOptIn;

    const shareToggle = el('shareIncludeScenarioBtn');
    if (shareToggle) shareToggle.setAttribute('aria-pressed', String(includeScenarioInShare));

    const undoBtn = el('undoStepBtn');
    const redoBtn = el('redoStepBtn');
    if (undoBtn) undoBtn.disabled = !historyStack.canUndo();
    if (redoBtn) redoBtn.disabled = !historyStack.canRedo();

    el('rulePeriodIn').value = state.rulePeriod;
    el('childrenIn').value = state.qualifyingChildren;
    el('stayDurationIn').value = state.stayDuration;
    el('singleParentIn').value = state.singleParentTax;
    syncTextInputs();

    el('incomeIn').classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'jointTaxableIncomeEur'));
    el('daysIn').classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'daysPerMonth'));
    el('municipalIn').classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'municipalSurtaxPct'));

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      const btn = el(btnId);
      if (btn) btn.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }

    if (activeHashError) {
      setRetracted(t.invalidHashMsg);
      return;
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(t.invalidMsg);
      return;
    }

    lastValidResult = res;
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = '';
      msgEl.hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const periodTag = res.ruleSetId === 'be-ikt-2026-jan'
      ? 'Jan–Sep 2026'
      : (isNl ? 'Okt–Dec 2026' : 'Oct–Dec 2026');
    el('traceRuleVal').textContent = `${res.ruleSetId} · ${periodTag}`;

    const pill = el('statusPill');
    if (res.spEnhancedEligible) {
      pill.textContent = isNl
        ? `Alleenst. ${fmtPctBps(res.fedEffectiveRateBps, lang)}`
        : `Single Parent ${fmtPctBps(res.fedEffectiveRateBps, lang)}`;
      pill.dataset.status = 'enhanced';
    } else {
      pill.textContent = isNl
        ? `IKT ${fmtEurCents(res.grossDailyCents, lang)}/dag · 45% fed.`
        : `IKT ${fmtEurCents(res.grossDailyCents, lang)}/day · 45% fed.`;
      pill.dataset.status = 'ok';
    }

    el('heroNetOut').textContent = `${fmtEurCents(res.netMonthlyCents, lang)}/${isNl ? 'mnd' : 'mo'}`;
    el('heroSubOut').textContent = isNl
      ? `${fmtEurCents(res.effectiveNetDailyCents, lang)}/dag netto · ${fmtPctBps(res.effectiveSubsidyBps, lang)} fiscaal gedekt`
      : `${fmtEurCents(res.effectiveNetDailyCents, lang)}/day net · ${fmtPctBps(res.effectiveSubsidyBps, lang)} covered by tax credit`;

    const grossMo = res.grossMonthlyCents;
    const fedMo = Number((BigInt(res.baseFedAnnualCents) + BigInt(res.enhancedSupplementAnnualCents) + 6n) / 12n);
    const muniMo = res.monthlyTaxSavingCents - fedMo;
    const pct = v => (grossMo > 0 ? Math.min(100, Math.max(0, (v / grossMo) * 100)).toFixed(1) : '0.0');

    el('barGrossVal').textContent = fmtEurCents(grossMo, lang);
    el('barFedVal').textContent = fedMo > 0 ? `−${fmtEurCents(fedMo, lang)}` : fmtEurCents(0, lang);
    el('barMuniVal').textContent = muniMo > 0 ? `−${fmtEurCents(muniMo, lang)}` : fmtEurCents(0, lang);
    el('barNetVal').textContent = fmtEurCents(res.netMonthlyCents, lang);
    el('barGrossFill').style.width = grossMo > 0 ? '100%' : '0%';
    el('barFedFill').style.width = `${pct(fedMo)}%`;
    el('barMuniFill').style.width = `${pct(muniMo)}%`;
    el('barNetFill').style.width = `${pct(res.netMonthlyCents)}%`;

    el('dailyGrossOut').textContent = `${fmtEurCents(res.grossDailyCents, lang)}/${isNl ? 'dag' : 'day'}`;
    el('dailyGrossSub').textContent = isNl
      ? `Volle dag ${fmtEurCents(res.fullDayTariffCents, lang)} × ${res.durationPct}%`
      : `Full day ${fmtEurCents(res.fullDayTariffCents, lang)} × ${res.durationPct}%`;

    el('monthlyTaxOut').textContent = `−${fmtEurCents(res.monthlyTaxSavingCents, lang)}`;
    el('monthlyTaxSub').textContent = isNl
      ? `${fmtEurCents(res.totalTaxSavingAnnualCents, lang)}/jr · max ${fmtEurCents(FED_DAILY_CAP_CENTS, lang)}/dag`
      : `${fmtEurCents(res.totalTaxSavingAnnualCents, lang)}/yr · cap ${fmtEurCents(FED_DAILY_CAP_CENTS, lang)}/day`;

    el('annualNetOut').textContent = fmtEurCents(res.netAnnualCents, lang);
    el('annualNetSub').textContent = isNl
      ? `Bruto ${fmtEurCents(res.grossAnnualCents, lang)} (12× constant)`
      : `Gross ${fmtEurCents(res.grossAnnualCents, lang)} (12× constant)`;

    el('splitNetOut').textContent = fmtEurCents(res.splitNetAnnualCents, lang);
    el('splitNetSub').textContent = isNl
      ? `9m ${fmtEurCents(res.janGrossDailyCents, lang)} + 3m ${fmtEurCents(res.octGrossDailyCents, lang)}/dag`
      : `9m ${fmtEurCents(res.janGrossDailyCents, lang)} + 3m ${fmtEurCents(res.octGrossDailyCents, lang)}/day`;

    el('detailBaseOut').textContent = res.lowIncomeDiscountPct > 0
      ? `${fmtEurCents(res.baseFullDayCents, lang)} − ${res.lowIncomeDiscountPct}% = ${fmtEurCents(res.afterLowIncomeCents, lang)}`
      : `${fmtEurCents(res.baseFullDayCents, lang)} (${isNl ? '0% lage-ink.' : '0% low-inc.'})`;

    el('detailKindOut').textContent = res.kindkortingCents > 0
      ? `−${fmtEurCents(res.kindkortingCents, lang)} → ${fmtEurCents(res.fullDayTariffCents, lang)} (min ${fmtEurCents(res.minTariffCents, lang)})`
      : `${fmtEurCents(0, lang)} → ${fmtEurCents(res.fullDayTariffCents, lang)} (min ${fmtEurCents(res.minTariffCents, lang)})`;

    el('detailFedOut').textContent = `${fmtEurCents(res.eligibleDailyCents, lang)}/${isNl ? 'dag' : 'day'} × ${fmtPctBps(res.fedEffectiveRateBps, lang)}`
      + (res.municipalSavingAnnualCents > 0 ? ` + ${fmtEurCents(res.municipalSavingAnnualCents, lang)} ${isNl ? 'gem.' : 'muni'}` : '');

    el('detailSplitOut').textContent = `${fmtEurCents(res.splitGrossAnnualCents, lang)} − ${fmtEurCents(res.splitTaxSavingAnnualCents, lang)} = ${fmtEurCents(res.splitNetAnnualCents, lang)}`;
  }

  function applyStatePatch(patch, { mergeKey = null, pushHistory = true } = {}) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    if (pushHistory) historyStack.push(state, mergeKey || 'edit', { mergeKey });
    persistIfOptedIn();
    render();
  }

  // Numeric inputs: preserve invalid drafts & retract outputs; never drop invalid drafts on select/toggle changes!
  el('incomeIn').addEventListener('input', e => {
    clearHashErrorOnUserAction();
    const raw = e.target.value;
    const v = parseEurCentsStrict(raw, { min: 0, max: MAX_INCOME_CENTS });
    if (v === null) {
      drafts.jointTaxableIncomeEur = raw;
      render();
    } else {
      delete drafts.jointTaxableIncomeEur;
      applyStatePatch({ jointTaxableIncomeCents: v }, { mergeKey: 'income' });
    }
  });

  el('daysIn').addEventListener('input', e => {
    clearHashErrorOnUserAction();
    const raw = e.target.value;
    const v = parseIntStrict(raw, { min: MIN_DAYS_PER_MONTH, max: MAX_DAYS_PER_MONTH });
    if (v === null) {
      drafts.daysPerMonth = raw;
      render();
    } else {
      delete drafts.daysPerMonth;
      applyStatePatch({ daysPerMonth: v }, { mergeKey: 'days' });
    }
  });

  el('municipalIn').addEventListener('input', e => {
    clearHashErrorOnUserAction();
    const raw = e.target.value;
    const v = parseTenthsStrict(raw, { min: 0, max: MAX_MUNICIPAL_TENTHS });
    if (v === null) {
      drafts.municipalSurtaxPct = raw;
      render();
    } else {
      delete drafts.municipalSurtaxPct;
      applyStatePatch({ municipalSurtaxTenths: v }, { mergeKey: 'muni' });
    }
  });

  // Select changes strictly preserve any existing invalid numeric drafts!
  el('rulePeriodIn').addEventListener('change', e => applyStatePatch({ rulePeriod: e.target.value }, { mergeKey: 'period' }));
  el('childrenIn').addEventListener('change', e => applyStatePatch({ qualifyingChildren: e.target.value }, { mergeKey: 'children' }));
  el('stayDurationIn').addEventListener('change', e => applyStatePatch({ stayDuration: e.target.value }, { mergeKey: 'stay' }));
  el('singleParentIn').addEventListener('change', e => applyStatePatch({ singleParentTax: e.target.value }, { mergeKey: 'sp' }));

  // Presets & Reset (explicit user action clears drafts)
  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (btn) {
      btn.addEventListener('click', () => {
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        historyStack.push(state, presetKey);
        persistIfOptedIn();
        render();
      });
    }
  }

  function resetToDefault() {
    clearHashErrorOnUserAction();
    drafts = {};
    state = { ...DEFAULT_STATE };
    historyStack.push(state, 'reset');
    persistIfOptedIn();
    const eb = el('errorBanner');
    if (eb) eb.hidden = true;
    render();
  }
  el('resetBtn').addEventListener('click', resetToDefault);
  el('errorReset').addEventListener('click', resetToDefault);

  // Undo / Redo
  el('undoStepBtn').addEventListener('click', () => {
    const prev = historyStack.undo();
    if (!prev) return;
    clearHashErrorOnUserAction();
    drafts = {};
    state = prev;
    persistIfOptedIn();
    render();
  });
  el('redoStepBtn').addEventListener('click', () => {
    const next = historyStack.redo();
    if (!next) return;
    clearHashErrorOnUserAction();
    drafts = {};
    state = next;
    persistIfOptedIn();
    render();
  });

  // Summary builder (used for Copy Summary and opt-in Share)
  function buildSummaryText(res) {
    const lang = getLang();
    const isNl = lang === 'nl-BE';
    return [
      isNl ? `Kinderopvang Vlaanderen (${res.ruleSetId})` : `Flanders Childcare IKT (${res.ruleSetId})`,
      `${isNl ? 'Bruto dagtarief' : 'Gross daily fee'}: ${fmtEurCents(res.grossDailyCents, lang)} (${res.durationPct}%)`,
      `${isNl ? 'Bruto per maand' : 'Gross monthly'}: ${fmtEurCents(res.grossMonthlyCents, lang)}`,
      `${isNl ? 'Fiscaal voordeel/mnd' : 'Tax saving/mo'}: -${fmtEurCents(res.monthlyTaxSavingCents, lang)} (${fmtPctBps(res.fedEffectiveRateBps, lang)})`,
      `${isNl ? 'Netto per maand' : 'Net monthly'}: ${fmtEurCents(res.netMonthlyCents, lang)}`,
      `${isNl ? '2026 kalenderjaar (9+3 mnd)' : '2026 calendar split (9+3 mo)'}: ${fmtEurCents(res.splitNetAnnualCents, lang)} netto`
    ].join('\n');
  }

  async function copyTextWithFallback(text, okMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? okMsg : 'Copy failed');
    } catch {
      showToast('Copy failed');
    }
  }

  // Share toggle + Clean Share (NO summary unless #shareIncludeScenarioBtn is ON; AbortError handled cleanly!)
  el('shareIncludeScenarioBtn').addEventListener('click', () => {
    includeScenarioInShare = !includeScenarioInShare;
    el('shareIncludeScenarioBtn').setAttribute('aria-pressed', String(includeScenarioInShare));
  });

  el('shareBtn').addEventListener('click', async () => {
    const t = messages[getLang()] || messages['nl-BE'];
    const cleanUrl = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const includeText = includeScenarioInShare && lastValidResult !== null;
    const payloadText = includeText ? buildSummaryText(lastValidResult) : '';
    const shareObj = cleanUrl
      ? (includeText ? { title, text: payloadText, url: cleanUrl } : { title, url: cleanUrl })
      : (includeText ? { title, text: payloadText } : { title });

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareObj);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const fallbackStr = includeText
      ? (cleanUrl ? `${payloadText}\n${cleanUrl}` : payloadText)
      : (cleanUrl || title);
    await copyTextWithFallback(fallbackStr, includeText ? t.copied : t.linkCopied);
  });

  el('copySummaryBtn').addEventListener('click', async () => {
    if (!lastValidResult) return;
    const t = messages[getLang()] || messages['nl-BE'];
    await copyTextWithFallback(buildSummaryText(lastValidResult), t.copied);
  });

  el('exportCsvBtn').addEventListener('click', () => {
    if (!lastValidResult) return;
    const res = lastValidResult;
    const t = messages[getLang()] || messages['nl-BE'];
    const rows = [
      ['Metric', 'Value'],
      ['RuleSet', res.ruleSetId],
      ['Base Full-Day Tariff (EUR)', formatCentsForInput(res.baseFullDayCents)],
      ['Low-Income Reduction (%)', String(res.lowIncomeDiscountPct)],
      ['Kindkorting (EUR/day)', formatCentsForInput(res.kindkortingCents)],
      ['Full-Day Tariff (EUR)', formatCentsForInput(res.fullDayTariffCents)],
      ['Stay Duration (%)', String(res.durationPct)],
      ['Gross Daily Fee (EUR)', formatCentsForInput(res.grossDailyCents)],
      ['Gross Monthly Fee (EUR)', formatCentsForInput(res.grossMonthlyCents)],
      ['Eligible Daily Cost (EUR)', formatCentsForInput(res.eligibleDailyCents)],
      ['Federal Base Reduction Annual (EUR)', formatCentsForInput(res.baseFedAnnualCents)],
      ['Single-Parent Supplement Annual (EUR)', formatCentsForInput(res.enhancedSupplementAnnualCents)],
      ['Municipal Surtax Saving Annual (EUR)', formatCentsForInput(res.municipalSavingAnnualCents)],
      ['Total Tax Saving Monthly (EUR)', formatCentsForInput(res.monthlyTaxSavingCents)],
      ['Net Monthly Out-of-Pocket (EUR)', formatCentsForInput(res.netMonthlyCents)],
      ['Net Annual Constant-Rate (EUR)', formatCentsForInput(res.netAnnualCents)],
      ['2026 Calendar Split Gross (EUR)', formatCentsForInput(res.splitGrossAnnualCents)],
      ['2026 Calendar Split Net (EUR)', formatCentsForInput(res.splitNetAnnualCents)]
    ];
    const csv = CalculatorKit.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `be-kinderopvang-${res.ruleSetId}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t.csvExported);
  });

  el('printBtn').addEventListener('click', () => window.print());

  // Hashchange & empty-# recovery (R266)
  window.addEventListener('hashchange', () => {
    const status = parseScenarioHashStatus(location.hash);
    if (status.status === 'empty') {
      activeHashError = null;
      render();
    } else if (status.status === 'invalid') {
      activeHashError = status.reason || 'invalid-hash';
      render();
    } else if (status.status === 'valid') {
      activeHashError = null;
      drafts = {};
      state = { ...status.state };
      render();
    }
  });

  // Mobile tabs
  const grid = document.querySelector('.workbench-grid');
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      if (grid) grid.dataset.activeTab = btn.dataset.tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Help dialog, language switch, and strict opt-in storage controls
  const helpDialog = el('helpDialog');
  el('help').addEventListener('click', () => { if (helpDialog) helpDialog.showModal(); });
  el('close').addEventListener('click', () => { if (helpDialog && helpDialog.open) helpDialog.close(); });

  if (languageSel) {
    languageSel.addEventListener('change', () => {
      langChoice = matchLanguage(languageSel.value);
      if (storageOptIn) {
        try {
          if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
          else localStorage.removeItem(LANG_KEY);
        } catch {}
      }
      render();
    });
  }
  window.addEventListener('languagechange', () => { if (!langChoice) render(); });

  el('saveInputsOptIn').addEventListener('change', e => {
    storageOptIn = Boolean(e.target.checked);
    storageGeneration += 1;
    storageCtrl = createStorageCtrl(storageGeneration);
    if (storageOptIn) {
      try {
        localStorage.setItem(OPT_IN_KEY, '1');
        if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
      } catch {}
      persistIfOptedIn();
    } else {
      clearAllStorageKeys();
    }
  });

  function handleClearSaved() {
    storageOptIn = false;
    storageGeneration += 1;
    clearAllStorageKeys();
    storageCtrl = createStorageCtrl(storageGeneration);
    const sb = el('storageBanner');
    if (sb) sb.hidden = true;
    const t = messages[getLang()] || messages['nl-BE'];
    showToast(t.savedCleared);
    render();
  }
  el('clearSavedBtn').addEventListener('click', handleClearSaved);
  el('recoverStorageBtn').addEventListener('click', handleClearSaved);

  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
  render();
}

if (isNodeCjs) {
  module.exports = {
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
  };
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
