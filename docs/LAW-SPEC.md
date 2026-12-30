# LAW-SPEC — `be-kinderopvang` (`Belgium — Flanders & Federal` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `be-kinderopvang`
- **Primary Model / Region**: `M14` (Childcare Cost & Net Return-to-Work Subsidy) · `BE-VLG` / `BE` (`timeZone`: `Europe/Brussels`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (dual 2026 Flanders IKT ruleSets: `be-ikt-2026-jan` `2026-01-01`–`2026-09-30` and `be-ikt-2026-oct` `2026-10-01`–`2026-12-31`; Federal WIB 92 Art. 145^35 income year `2026` / assessment year `2027`) (`reviewDue`: `2027-01-01`)
- **R0 Status**: `R0-VERIFIED`（Codex R0 獨立雙核通過 · Session: `01a2c71b-6aa7-7f53-99ea-e344b89b657e` · Checked At: `2026-12-30`）
- **Rule pin**:
  - `be-ikt-2026-jan` (`2026-01-01`–`2026-09-30`): Flanders Subsidiebesluit 22 november 2013 (Art. 1, 7°/2, Art. 27–34/1, Art. 60 as amended by BVR 19 september 2025) & Ministerieel besluit 23 april 2014 (Art. 6, 25–28), pre-October 2026 indexed tariff table (`€6.47` min / `€35.89` max / `€4.05` kindkorting / MB Art. 28 §1 low-income taper `≤ €19,978.53`–`€21,178.53`).
  - `be-ikt-2026-oct` (`2026-10-01`–`2026-12-31`, active default for `2026-10-01+`): +3.27% health-index cycle (`€6.68` min / `€37.06` max / `€4.18` kindkorting / MB Art. 28 §1 low-income taper `≤ €22,737.03`–`€23,937.03`).
  - `BE-FED-WIB145-35-2026` (`2026-01-01`–`2026-12-31`): Federal WIB 92 Art. 145^35, income year `2026` (aanslagjaar `2027`), daily cap `€17.30`, standard rate `45%`, plus single-parent low-income enhanced rate up to `75%` (`≤ €19,720` full 75%, degressive `45% + 30% × (24,990 − I) / 5,270` up to `€24,990`, requires `≥ €4,200` net professional income).
  - Exclusions: Wallonia (ONE) and French-Community Brussels childcare schedules; unsubsidized free-price (`vrije prijs`) crèches; OCMW / IVT individualized hardship reductions (`€4.01` / `€2.11` / 25% hardship decision); multiples (`meerling`) extra per-child stacking discount (explicitly excluded with UI disclosure — parents of multiples should verify exact `meerlingkorting` in *Mijn Opgroeien*); and the mutually exclusive under-3 tax-free allowance supplement (`toeslag belastingvrije som < 3 jaar`). Refuses calculation if calculation date falls outside `2026-01-01`–`2026-12-31`.
- **Review**: Public verification covers both 2026 Flanders IKT periods (Jan–Sep and Oct–Dec), MB Art. 28 §1 general low-income reduction taper, 1 January 2026 30-month `kindkorting` reform, Federal WIB 92 Art. 145^35 2026 daily cap (`€17.30`), 45% standard rate, single-parent degressive 75% rate, and municipal surtax interaction. Single-period `× 12` annualization is explicitly labelled as **constant-rate annualized** alongside the **2026 calendar-year split** (`9 mo JAN + 3 mo OCT`). Product assumptions (`daysPerMonth`, `municipalSurtaxPct`, sufficient PIT liability) are explicitly marked non-statutory.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Vlaamse Codex — Subsidiebesluit van 22 november 2013 (Besluit van de Vlaamse Regering houdende de subsidies en de eraan gekoppelde voorwaarden voor de realisatie van specifieke dienstverlening door gezinsopvang en groepsopvang van baby's en peuters, DID `1023549`, Art. 1, 7°/2, Art. 27–34/1, Art. 60; amended by BVR 19 september 2025) | `2026-01-01` – `2026-12-31` | `in-force` | https://codex.vlaanderen.be/PrintDocument.ashx?datum=2026-10-03&geannoteerd=false&id=1023549&print=false |
| S2 | Vlaamse Codex — Ministerieel besluit van 23 april 2014 tot uitvoering van het Subsidiebesluit van 22 november 2013 (DID `1024268`, Art. 6 annual 1 October health-index adjustment, Art. 25 coefficients & €3,700/+€0.60 unindexed steps, Art. 26 min/max tariffs, Art. 28 §1 low-income taper & §2 kindkorting) | `2026-01-01` – `2026-12-31` | `in-force` | https://codex.vlaanderen.be/PrintDocument.ashx?datum=2026-10-03&geannoteerd=false&id=1024268&print=false |
| S3 | Opgroeien (Vlaamse Overheid) — Official Indexed Inkomenstarief & Subsidieberekening 2026 Publication (`publicaties.vlaanderen.be/view-file/86705`, p. 27: exact Jan–Sep 2026 and Oct 2026–Sep 2027 indexed brackets, low-income taper tables, min/max tariffs, kindkorting) | `2026-01-01` – `2027-09-30` | `in-force` | https://publicaties.vlaanderen.be/view-file/86705 |
| S4 | Vlaanderen.be / Opgroeien (Kind en Gezin) — Kinderopvang met inkomenstarief (IKT) & Mijn Opgroeien official 2026 tariff guide | `2026-01-01` – `2027-09-30` | `in-force` | https://www.vlaanderen.be/kinderopvang-met-inkomenstarief |
| S5 | FOD Financiën (Belgium.be) — Belastingvermindering voor kinderopvangkosten (WIB 92 Art. 145^35; income year 2026 / assessment year 2027 indexed daily cap €17.30, 45% standard rate, single-parent low-income up to 75% degressive `€19,720`–`€24,990` with `≥ €4,200` professional income) | `2026-01-01` – `2026-12-31` | `in-force` | https://financien.belgium.be/nl/particulieren/gezin/kinderopvang |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### A. Dual 2026 Flanders Inkomenstarief (IKT) RuleSets (`Opgroeien PDF 86705 p. 27` & `MB 23 April 2014`)
Starting in 2026, Flanders IKT indexation moved from 1 January to **1 October** annually (+3.27% health-index adjustment on `2026-10-01` per Art. 6 MB 23 April 2014). Both 2026 periods are modeled deterministically by effective date:

| Parameter | `be-ikt-2026-jan` (`2026-01-01` – `2026-09-30`) | `be-ikt-2026-oct` (`2026-10-01` – `2026-12-31`, default) | Statutory Reference |
|---|---:|---:|---|
| Standard minimum daily tariff (`standaard minimumtarief`) | **€6.47 / day** | **€6.68 / day** | Art. 26 MB 23 April 2014 |
| Exceptional minimum tariff (`uitzonderlijk minimumtarief`, IVT/social, reference) | €3.88 / day | €4.01 / day | Art. 26 MB 23 April 2014 |
| Lowest social/OCMW tariff (`laagst mogelijke inkomenstarief`, reference) | €2.04 / day | €2.11 / day | Art. 26 MB 23 April 2014 |
| Maximum daily tariff (`maximumtarief`) | **€35.89 / day** | **€37.06 / day** | Art. 26 MB 23 April 2014 |
| Child discount (`kindkorting`, per additional qualifying child from 2nd child onward) | **€4.05 / day** | **€4.18 / day** | Art. 28 §2 MB 23 April 2014 |
| Bracket 1 upper income bound (`× 0.000385`) | **€54,125.08** | **€55,894.97** | Art. 25, 1° MB 23 April 2014 |
| Bracket 1 tariff cap | **€20.55 / day** | **€21.22 / day** | Art. 25, 1° MB 23 April 2014 |
| Bracket 2 upper income bound (`× 0.000380`) | **€77,442.79** | **€79,975.17** | Art. 25, 2° MB 23 April 2014 |
| Bracket 2 tariff cap / Bracket 3 base | **€27.18 / day** | **€28.07 / day** | Art. 25, 2°–3° MB 23 April 2014 |
| Bracket 3 step width & step increment (unindexed per Art. 6) | **€3,700.00** / **+€0.60** | **€3,700.00** / **+€0.60** | Art. 6 & Art. 25, 3° MB 23 April 2014 |
| General low-income reduction (`MB Art. 28 §1`): full **25%** upper bound (`T_25`) | **€19,978.53** | **€22,737.03** | Art. 28 §1 MB 23 April 2014 |
| General low-income reduction: taper step (`-1 pp` per started `€50.00` above `T_25`) | `€19,978.54` – `€21,178.53` (`24%` → `1%`) | `€22,737.04` – `€23,937.03` (`24%` → `1%`) | Art. 28 §1 MB 23 April 2014 |
| General low-income reduction: phase-out (`0%` at/above) | **≥ €21,178.54** | **≥ €23,937.04** | Art. 28 §1 MB 23 April 2014 |

#### B. Stay-Duration Multipliers (Per Attendance Day)

| Stay Category | Daily Duration | Multiplier | Applicability |
|---|---|---:|---|
| Full day (`volle dag`) | `5 hours` to `< 11 hours` | **100%** | Standard crèche / childminder day |
| Half day (`halve dag`) | `< 5 hours` (or `3h to < 5h`) | **60%** | Babies & toddlers (`< 5h` = 60%) and school-going children (`3h to < 5h`) |
| Short stay (`korte opvang`) | `< 3 hours` | **40%** | School-going children (`buitenschoolse opvang`) only |
| Extended / flexible stay | `≥ 11 hours` | **160%** | Licensed flexible care locations using a percentage tariff (`procentueel tarief`) only |

#### C. Federal Childcare Tax Reduction (`Belastingvermindering voor kinderopvang` — WIB 92 Art. 145^35, Income Year `2026` / Assessment Year `2027`)

| Parameter | Statutory Value (`2026` / AJ `2027`) | Statutory Reference |
|---|---:|---|
| Maximum eligible cost per child per paid, actually-attended day (`281.86` attest) | **€17.30 / day** | WIB 92 Art. 145^35 & FOD Financiën 2026 indexation |
| Standard federal tax reduction rate (`belastingvermindering`, non-refundable) | **45%** | WIB 92 Art. 145^35 |
| Single-parent enhanced rate — minimum net professional income requirement | **≥ €4,200.00 / year** | WIB 92 Art. 145^35 |
| Single-parent enhanced rate — full **75%** (`45%` + `30%` supplement) upper bound | **≤ €19,720.00 / year** | WIB 92 Art. 145^35 (code `1101`, net taxable income) |
| Single-parent enhanced rate — degressive taper zone (`€19,720.01` – `€24,989.99`) | `45% + 30% × (24,990 − I) / 5,270` | WIB 92 Art. 145^35 |
| Single-parent enhanced rate — phase-out to standard `45%` | **≥ €24,990.00 / year** | WIB 92 Art. 145^35 |
| Refundability of enhanced `+30%` single-parent supplement | **Convertible to refundable tax credit** (`belastingkrediet`) if tax due is insufficient | WIB 92 Art. 145^35 (Note: do **not** apply municipal surtax multiplier to any refundable credit portion!) |
| Qualifying child age limit | `< 14 years` (`< 21 years` if severe disability) | WIB 92 Art. 145^35 |

---

### 3.2 Formula, Calculation Order & Statutory Rounding

All monetary calculations MUST use exact **BigInt integer euro-cent arithmetic** (`HALF_UP` rounding: `divRoundHalfUp(num, den) = (num * 2n + den) / (2n * den)` for non-negative BigInts; zero `Number.EPSILON` floating-point drift). For example, `€31,000.00 × 0.000385 = 3100000 × 385 / 1,000,000 = 1193.5 cents → 1194 cents = €11.94` exact.

1. **Base Full-Day Tariff (`baseCents`, before low-income taper & kindkorting)**:
   Let `I` be joint net taxable income in integer cents (`incomeCents`), and `B1`, `B2`, `cap1`, `cap2`, `maxTariff`, `minTariff` be the active ruleSet constants in cents:
   - If `I ≤ B1`: `raw = divRoundHalfUp(I * 385n, 1_000_000n)`; `baseCents = min(raw, cap1)`.
   - Else if `I ≤ B2`: `raw = divRoundHalfUp(I * 380n, 1_000_000n)`; `baseCents = min(raw, cap2)`.
   - Else (`I > B2`): `steps = ceilDiv(I - B2, 370_000n)`; `baseCents = min(cap2 + steps * 60n, maxTariff)`.
2. **General Statutory Low-Income Reduction (`MB Art. 28 §1`, applied BEFORE `kindkorting` and minimum floor)**:
   Let `T25` be the full-25% upper bound in cents (`1_997_853n` for Jan–Sep 2026; `2_273_703n` for Oct–Dec 2026):
   - If `I ≤ T25`: `lowIncomePct = 25n`.
   - Else: `taperSteps = ceilDiv(I - T25, 5_000n)` (each started `€50.00` reduces the discount by `1 pp`); `lowIncomePct = taperSteps >= 25n ? 0n : 25n - taperSteps`.
   - `afterLowIncomeCents = divRoundHalfUp(baseCents * (100n - lowIncomePct), 100n)`.
3. **Child Discount (`kindkorting`, `MB Art. 28 §2`) & Minimum-Tariff Floor**:
   - `extraChildren = qualifyingChildren > 1 ? BigInt(qualifyingChildren - 1) : 0n`.
   - `kindkortingCents = extraChildren * kindkortingPerChildCents` (`405n` Jan–Sep / `418n` Oct–Dec).
   - `fullDayTariffCents = max(minTariff, afterLowIncomeCents - kindkortingCents)`.
4. **Stay-Duration Adjustment (`grossDailyCents`)**:
   - `grossDailyCents = divRoundHalfUp(fullDayTariffCents * durationPct, 100n)` where `durationPct ∈ {100n, 60n, 40n, 160n}`.
5. **Gross Monthly, Constant-Rate Annualized, & 2026 Calendar-Year Split**:
   - `grossMonthlyCents = grossDailyCents * BigInt(daysPerMonth)`
   - **Constant-rate annualized** (holding the selected period's rate constant for 12 months): `grossAnnualCents = grossMonthlyCents * 12n`.
   - **2026 calendar-year split** (9 months at `be-ikt-2026-jan` + 3 months at `be-ikt-2026-oct`):
     - `splitGrossAnnualCents = grossMonthlyJanCents × 9 + grossMonthlyOctCents × 3`
     - `splitQualifyingAnnualCents = (eligibleDailyJanCents × daysPerMonth × 9) + (eligibleDailyOctCents × daysPerMonth × 3)`
     - Federal 45% base, optional single-parent supplement, and optional municipal surtax are computed **once** on `splitQualifyingAnnualCents` with BigInt `HALF_UP` (matching a single Belgian PIT return for income year 2026).
6. **Federal Childcare Tax Reduction (`WIB 92 Art. 145^35`)**:
   - `eligibleDailyCents = min(grossDailyCents, 1730n)` (`€17.30` cap applies per paid, actually-attended day per child).
   - `eligibleMonthlyCents = eligibleDailyCents * BigInt(daysPerMonth)`; `eligibleAnnualCents = eligibleMonthlyCents * 12n` (or `9 * jan + 3 * oct` for calendar split).
   - **Base Federal Reduction (`45%`, non-refundable)**:
     `baseFedAnnualCents = divRoundHalfUp(eligibleAnnualCents * 45n, 100n)`.
   - **Optional Single-Parent Enhanced Supplement (`up to +30%`, total up to `75%`)**:
     Applies ONLY when `isSingleParent === true` AND `hasMinProfIncome (≥ €4,200)` AND `I < 2_499_000n`:
     - If `I ≤ 1_972_000n`: `extraRateNum = 30n`, `extraRateDen = 100n` (full `+30%`, total `75%`).
     - Else (`1_972_000n < I < 2_499_000n`): exact rational degressive supplement `extra = 30/100 × (2_499_000n - I) / 527_000n`:
       `enhancedSupplementAnnualCents = divRoundHalfUp(eligibleAnnualCents * 30n * (2_499_000n - I), 100n * 527_000n)`.
     - Else (`I ≥ 2_499_000n`): `enhancedSupplementAnnualCents = 0n`.
   - **Optional Municipal Surtax Uplift (`gemeentebelasting`, default `0%`, user input `0%–9%`)**:
     - Municipal surtax (`m` in basis points or tenths of a percent) applies to the **non-refundable federal tax reduction** (assuming sufficient PIT liability). Because any unused enhanced single-parent supplement converts to a **refundable tax credit** (`belastingkrediet`), the municipal surtax multiplier is applied conservatively ONLY to the non-refundable `45%` base reduction (and NEVER to a refundable credit portion):
       `municipalSavingAnnualCents = divRoundHalfUp(baseFedAnnualCents * municipalBps, 10_000n)`.
   - `totalTaxSavingAnnualCents = baseFedAnnualCents + enhancedSupplementAnnualCents + municipalSavingAnnualCents`.
   - `monthlyTaxSavingCents = divRoundHalfUp(totalTaxSavingAnnualCents, 12n)`.
7. **Net Out-of-Pocket Childcare Cost**:
   - `netMonthlyCents = grossMonthlyCents - monthlyTaxSavingCents`.
   - `netAnnualCents = grossAnnualCents - totalTaxSavingAnnualCents`.

#### Statutory Rules vs Local Conventions / Product Assumptions
- **Hard Statutory Law**: Dual 2026 Flanders IKT brackets (`be-ikt-2026-jan` & `be-ikt-2026-oct`), MB Art. 28 §1 general low-income reduction taper, unindexed Bracket 3 steps (`€3,700` / `+€0.60`), `kindkorting` (`€4.05` / `€4.18`) & 1 Jan 2026 30-month age reform, duration multipliers (`100% / 60% / 40% / 160%`), and Federal WIB 92 Art. 145^35 daily cap (`€17.30`), `45%` standard rate, and single-parent degressive `75%` rate (`€19,720`–`€24,990`, `≥ €4,200` professional income).
- **Product / Local Conventions (explicitly disclosed in UI)**:
  - Default `20` paid, actually-attended days/month (`240` days/year) for monthly return-to-work budgeting.
  - Constant-rate `× 12` annualization vs `9 mo JAN + 3 mo OCT` 2026 calendar-year split are both displayed and clearly labelled.
  - For the single-parent enhanced rate (`≥ €4,200` net professional income threshold), the calculator assumes **`netProfessionalIncome = jointTaxableIncome`** (entered income) since only one income field is collected.
  - Default `0%` municipal surtax (`gemeentebelasting`) in statutory core; optional user toggle (`0%–9%`) applied only to the non-refundable `45%` base reduction.
  - Assumes sufficient federal PIT liability to absorb the non-refundable `45%` reduction and assumes the taxpayer chooses the childcare reduction over the under-3 tax-free allowance supplement.

---

### 3.3 Eligibility, Exceptions & Exclusions

- **Flanders IKT Attest Requirement**: Parents must obtain an official *attest inkomenstarief* via *Mijn Opgroeien* before care starts (emergency childcare has a **30-day retroactive certificate window**). Without a valid attest, the provider charges the maximum tariff (`€35.89` Jan–Sep / `€37.06` Oct–Dec).
- **Kindkorting 2026 Age Cutoff (Determined by Actual Childcare Start Date)**:
  - Determined by the **actual childcare start date** (not certificate renewal date): care starting **on or after `2026-01-01`** counts dependent children only until the **first 30 September after turning 30 months old** (Art. 1, 7°/2 Subsidiebesluit).
  - Transitional rule (care already started **before `2026-01-01`**, Art. 60): dependent children count until the end of the calendar year turning **12**.
- **Multiples (`meerling`) Exclusion**: Multiples qualify for an additional `meerlingkorting` in *Mijn Opgroeien*; this calculator explicitly excludes multiples stacking and directs parents of twins/triplets to *Mijn Opgroeien* for their exact certificate.
- **Federal Tax Reduction Conditions (`WIB 92 Art. 145^35`)**:
  - Requires that the child is **fiscally dependent (`ten laste`)** or subject to **fiscal co-parenting (`fiscaal co-ouderschap`)**, plus professional income (`beroepsinkomsten`) and child age `< 14` (`< 21` if severely disabled).
  - Applies ONLY to **paid, actually-attended days** certified on fiscal attest **model 281.86**; paid absence/justified-absence days and extra charges (meals, diapers, membership fees) are excluded.
  - **Under-3 Manual Choice**: For children under 3 on 1 January of the assessment year, choosing between the Art. 145^35 childcare tax reduction and the additional tax-free allowance for children under 3 (`toeslag belastingvrije som < 3 jaar`) is the **taxpayer's manual choice** on the tax return (not automatic); both cannot be combined for the same child.
  - **Non-refundable 45% Base vs Refundable Single-Parent Supplement**: Standard `45%` reduction reduces PIT due to €0 minimum; unused single-parent enhanced `+30%` supplement converts into a refundable tax credit (`belastingkrediet`), and municipal surtax does not apply to refundable credit portions.
- **Out-of-Scope**: Wallonia (ONE), French-Community Brussels childcare, free-price (`vrije prijs`) crèches, OCMW / IVT individualized social reductions (`€4.01` / `€2.11` / 25% hardship decision).

---

## 4. Independent Ground-Truth Spot Checks（6 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding using exact BigInt euro-cent `HALF_UP` arithmetic (`20` paid attended days/month = `240` days/year, `0%` municipal surtax, non-single-parent `45%` federal unless stated):

1. **Case 1 (Oct 2026 Low-Income 25% Taper Floor — `MB Art. 28 §1`)**: `date = 2026-10-15`, `income = €22,000.00`, `qualifyingChildren = 1`, `stay = full_day (100%)`, `daysPerMonth = 20` → Bracket 1: `22,000 × 0.000385 = €8.47`; `income ≤ €22,737.03` → `25%` general low-income reduction (`MB Art. 28 §1`): `round2(8.47 × 75%) = €6.35` < floor `€6.68` → floored at `fullDayTariff = €6.68/day`; `grossMonthly = 6.68 × 20 = €133.60` (`€1,603.20/yr` constant-rate); Federal 45% on `min(6.68, 17.30) = €6.68/day` → `monthlyTaxSaving = €60.12` (`€721.44/yr`); `netMonthly = 133.60 − 60.12` = **`€73.48/month`** (`€881.76/year`).
2. **Case 2 (Oct 2026 Exact Half-Cent BigInt Rounding — Bracket 1)**: `date = 2026-10-15`, `income = €31,000.00`, `qualifyingChildren = 1`, `stay = full_day (100%)`, `daysPerMonth = 20` → Bracket 1: `31,000 × 0.000385 = 11.935` → exact BigInt `HALF_UP` = `€11.94/day` (`income ≥ €23,937.04` → `0%` low-income reduction); `grossMonthly = 11.94 × 20 = €238.80` (`€2,865.60/yr`); Federal 45% on `€11.94/day` → `annualTaxSaving = round2(2,865.60 × 0.45) = €1,289.52` (`€107.46/mo`); `netMonthly = 238.80 − 107.46` = **`€131.34/month`** (`€1,576.08/year`).
3. **Case 3 (Oct 2026 Mid-Income Exceeding €17.30 Cap — Bracket 1)**: `date = 2026-10-15`, `income = €50,000.00`, `qualifyingChildren = 1`, `stay = full_day (100%)`, `daysPerMonth = 20` → Bracket 1: `50,000 × 0.000385 = €19.25/day` (`≤ €21.22`); `grossMonthly = 19.25 × 20 = €385.00` (`€4,620.00/yr`); Federal 45% capped at `€17.30/day` (`€346.00/mo` eligible) → `monthlyTaxSaving = €155.70` (`€1,868.40/yr`); `netMonthly = 385.00 − 155.70` = **`€229.30/month`** (`€2,751.60/year`).
4. **Case 4 (Oct 2026 Maximum Tariff Cap — Bracket 3)**: `date = 2026-10-15`, `income = €140,000.00`, `qualifyingChildren = 1`, `stay = full_day (100%)`, `daysPerMonth = 20` → Bracket 3: `steps = ceil((140,000 − 79,975.17) / 3,700) = 17`; `28.07 + 17 × 0.60 = €38.27` → capped at `€37.06/day`; `grossMonthly = 37.06 × 20 = €741.20` (`€8,894.40/yr`); Federal 45% capped at `€17.30/day` → `monthlyTaxSaving = €155.70`; `netMonthly = 741.20 − 155.70` = **`€585.50/month`** (`€7,026.00/year`).
5. **Case 5 (Oct 2026 2-Child Family with Kindkorting — Bracket 2)**: `date = 2026-10-15`, `income = €70,000.00`, `qualifyingChildren = 2`, `stay = full_day (100%)`, `daysPerMonth = 20` → Bracket 2: `70,000 × 0.000380 = €26.60` (`≤ €28.07`); `kindkorting = 1 × €4.18 = €4.18` → `fullDayTariff = €22.42/day`; `grossMonthly = 22.42 × 20 = €448.40` (`€5,380.80/yr`); Federal 45% capped at `€17.30/day` → `monthlyTaxSaving = €155.70`; `netMonthly = 448.40 − 155.70` = **`€292.70/month`** (`€3,512.40/year`).
6. **Case 6 (Jan–Sep 2026 Dual-Period RuleSet + Half-Day 60% — Bracket 3)**: `date = 2026-06-15`, `income = €90,000.00`, `qualifyingChildren = 1`, `stay = half_day (60%)`, `daysPerMonth = 20` → `be-ikt-2026-jan` Bracket 3: `steps = ceil((90,000 − 77,442.79) / 3,700) = ceil(3.3938) = 4`; `fullDayTariff = 27.18 + 4 × 0.60 = €29.58/day`; half-day `60%`: `grossDailyFee = round2(29.58 × 0.60) = €17.75/day`; `grossMonthly = 17.75 × 20 = €355.00` (`€4,260.00/yr` constant-rate); Federal 45% capped at `€17.30/day` → `monthlyTaxSaving = €155.70`; `netMonthly = 355.00 − 155.70` = **`€199.30/month`** (`€2,391.60/year`). *(Compare Oct 2026 `€90,000` half-day: `€29.87 × 60% = €17.92/day`, `€358.40/mo` gross, `€202.70/mo` net; 2026 calendar-year split = `9 × €355.00 + 3 × €358.40 = €4,270.20` gross, `€1,868.40` federal saving, `€2,401.80` net.)*

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline: dual 2026 Flanders IKT ruleSets (`be-ikt-2026-jan` & `be-ikt-2026-oct`), MB Art. 28 §1 low-income 25% taper, kindkorting 30-month reform, & Federal WIB 92 Art. 145^35 income year 2026 (`€17.30`/day cap, 45% base + single-parent degressive 75%) | `verified-enacted-in-force` | S1, S2, S3, S4, S5 | R0 dual-verified by Codex (`01a2c71b-6aa7-7f53-99ea-e344b89b657e`); all P0/P1/P2 findings applied; cleared for build |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
