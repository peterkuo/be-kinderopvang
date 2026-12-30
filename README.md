# be-kinderopvang — Kinderopvang Vlaanderen (IKT) & Fiscaal Voordeel 2026

100% offline calculator for **Belgium Flanders Income-Related Childcare** (*Opgroeien / Kind en Gezin Inkomenstarief*, dual 2026 periods Jan–Sep & Oct–Dec) combined with the **Federal Childcare Tax Reduction** (*Belastingvermindering voor kinderopvang*, WIB 92 Art. 145^35, income year 2026 / assessment year 2027).

## Highlights
- **Dual 2026 Flanders IKT RuleSets**: `be-ikt-2026-jan` (€6.47–€35.89, kindkorting €4.05) & `be-ikt-2026-oct` (+3.27%: €6.68–€37.06, kindkorting €4.18), plus **2026 calendar-year split (9 mo Jan + 3 mo Oct)**.
- **MB Art. 28 §1 General Low-Income Reduction**: Automatic 25% reduction tapering −1 pp per €50 step, applied before `kindkorting` and minimum-tariff floor.
- **Federal Tax Reduction (WIB 92 Art. 145^35)**: €17.30/day cap, 45% standard rate, optional single-parent degressive rate up to 75% (€19,720–€24,990, ≥€4,200 professional income), and optional municipal surtax (`gemeentebelasting`) applied strictly to the non-refundable 45% base.
- **Privacy-First & Offline-First**: Strict opt-in `localStorage` (zero writes before opt-in), clean URL sharing, exact BigInt euro-cent math, bilingual `nl-BE` / `en`, A4 print, CSV export, and self-contained `offline.html`.

## Verification
```bash
node --test tools/verify.mjs
```
