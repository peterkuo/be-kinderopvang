'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-kinderopvang",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "BE-VLG / BE-Federal",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Vlaamse Overheid (Opgroeien / Kind en Gezin) — Subsidiebesluit 22 nov 2013 (DID 1023549) & MB 23 apr 2014 (DID 1024268); FOD Financiën — WIB 92 Art. 145^35 (AJ 2027)",
    "officialUrl": "https://www.vlaanderen.be/kinderopvang-met-inkomenstarief",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Brussels",
    "sources": [
      "Vlaamse Codex — Subsidiebesluit van 22 november 2013 (DID 1023549, Art. 1, 7°/2, Art. 27–34/1, Art. 60; gewijzigd door BVR 19 september 2025): Inkomenstarief (IKT) en herkalibrering kindkorting vanaf 1 januari 2026 (tot eerstvolgende 30 september na 30 maanden voor nieuwe attesten; overgangsregeling tot 12 jaar voor opvang gestart vóór 2026).",
      "Vlaamse Codex — Ministerieel besluit van 23 april 2014 tot uitvoering van het Subsidiebesluit van 22 november 2013 (DID 1024268, Art. 6 jaarlijkse indexering op 1 oktober, Art. 25 coëfficiënten 0,000385 / 0,000380 & niet-geïndexeerde schijven van €3.700 / +€0,60, Art. 26 min/max-tarieven, Art. 28 §1 algemene vermindering lage inkomens 25% degressief & §2 kindkorting).",
      "Opgroeien (Vlaamse Overheid) — Officiële publicatie 2026 (publicaties.vlaanderen.be/view-file/86705 p. 27): Beide 2026-periodes — 1 jan–30 sep 2026 (min €6,47, max €35,89, kindkorting €4,05, schijven €54.125,08/€20,55 & €77.442,79/€27,18, 25% lage-inkomensvermindering ≤€19.978,53–€21.178,53) en 1 okt–31 dec 2026 (+3,27%: min €6,68, max €37,06, kindkorting €4,18, schijven €55.894,97/€21,22 & €79.975,17/€28,07, 25% lage-inkomensvermindering ≤€22.737,03–€23.937,03).",
      "FOD Financiën (financien.belgium.be) — WIB 92 Art. 145^35 (inkomstenjaar 2026 / aanslagjaar 2027): Federale belastingvermindering kinderopvang 45% op werkelijk betaalde, effectief gepresteerde dagen (attest 281.86) begrensd tot €17,30/dag/kind; verhoogde degressieve vermindering voor alleenstaande ouders (code 1101, ≥€4.200 nettoberoepsinkomen) tot 75% (≤€19.720) aflopend naar 45% bij ≥€24.990."
    ],
    "exclusions": [
      "Indicatieve lokale berekening voor Vlaanderen (Opgroeien IKT) & Federale personenbelasting 2026 — vervangt geen officieel attest inkomenstarief via Mijn Opgroeien of belastingaanslag van de FOD Financiën.",
      "Wallonië (ONE), Franstalige Brusselse opvang, niet-gesubsidieerde opvang met vrije prijs, individueel verminderd tarief (IVT / OCMW €4,01 / €2,11 / 25% uitzondering) en de bijkomende meerlingkorting zijn uitgesloten van deze berekening.",
      "De federale aftrek geldt enkel voor effectief gepresteerde en betaalde opvangdagen (attest 281.86; betaalde afwezigheidsdagen, maaltijden en luiers zijn uitgesloten). Voor kinderen jonger dan 3 jaar is de keuze tussen kinderopvangvermindering en toeslag op de belastingvrije som een manuele keuze van de belastingplichtige."
    ],
    "assumptions": [
      "Alle bedragen worden 100% berekend in exacte gehele eurocenten met BigInt (HALF_UP afronding, nul zwevendekomma-afwijking).",
      "Jaarbedragen per periode zijn constant-tarief-projecties (12 × maandbedrag); de 2026-kalenderjaarsplitsing (9 mnd jan–sep + 3 mnd okt–dec) berekent de federale belastingvermindering éénmaal op het gecombineerde kalenderjaarbedrag.",
      "Voor de alleenstaandentoeslag (≥€4.200 nettoberoepsinkomen) wordt verondersteld dat het nettoberoepsinkomen gelijk is aan het ingevulde belastbaar inkomen. Optionele gemeentebelasting (standaard 0,0%) wordt enkel toegepast op de niet-terugbetaalbare federale basisvermindering van 45% (nooit op het eventueel terugbetaalbare belastingkrediet van de alleenstaandentoeslag)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "be-ikt-2026-jan",
      "from": "2026-01-01",
      "toExclusive": "2026-10-01",
      "paramsRef": "be2026Jan"
    },
    {
      "id": "be-ikt-2026-oct",
      "from": "2026-10-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "be2026Oct"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "jointTaxableIncomeEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "50000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "qualifyingChildren",
      "type": "enum",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "stayDuration",
      "type": "enum",
      "options": [
        "full",
        "half",
        "short",
        "extended"
      ],
      "default": "full",
      "privacy": "public",
      "required": true
    },
    {
      "id": "daysPerMonth",
      "type": "integer",
      "min": "1",
      "max": "23",
      "default": "20",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "singleParentTax",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalSurtaxPct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "90",
      "default": "0.0",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "midIncomeFullDay",
      "kind": "official",
      "values": {
        "jointTaxableIncomeEur": "50000.00",
        "qualifyingChildren": "1",
        "stayDuration": "full",
        "daysPerMonth": "20",
        "singleParentTax": "0",
        "municipalSurtaxPct": "0.0"
      }
    },
    {
      "id": "lowIncomeSingle",
      "kind": "official",
      "values": {
        "jointTaxableIncomeEur": "22000.00",
        "qualifyingChildren": "1",
        "stayDuration": "full",
        "daysPerMonth": "20",
        "singleParentTax": "1",
        "municipalSurtaxPct": "0.0"
      }
    },
    {
      "id": "twoChildrenKindkorting",
      "kind": "official",
      "values": {
        "jointTaxableIncomeEur": "70000.00",
        "qualifyingChildren": "2",
        "stayDuration": "full",
        "daysPerMonth": "20",
        "singleParentTax": "0",
        "municipalSurtaxPct": "0.0"
      }
    },
    {
      "id": "highIncomeMaxCap",
      "kind": "official",
      "values": {
        "jointTaxableIncomeEur": "140000.00",
        "qualifyingChildren": "1",
        "stayDuration": "full",
        "daysPerMonth": "20",
        "singleParentTax": "0",
        "municipalSurtaxPct": "7.0"
      }
    }
  ],
  "params": {
    "be2026Jan": {
      "minTariffCents": "647",
      "maxTariffCents": "3589",
      "kindkortingPerChildCents": "405",
      "b1UpperCents": "5412508",
      "b1CapCents": "2055",
      "b2UpperCents": "7744279",
      "b2CapCents": "2718",
      "b3StepIncomeCents": "370000",
      "b3StepTariffCents": "60",
      "lowIncomeFull25UpperCents": "1997853",
      "lowIncomeTaperStepCents": "5000",
      "fedDailyCapCents": "1730",
      "fedBaseRatePct": "45",
      "spMinIncomeCents": "420000",
      "spFull75UpperCents": "1972000",
      "spPhaseoutUpperCents": "2499000",
      "spTaperSpanCents": "527000",
      "maxIncomeCents": "100000000",
      "minDaysPerMonth": "1",
      "maxDaysPerMonth": "23",
      "maxMunicipalTenths": "90",
      "durationPctMap": {
        "full": "100",
        "half": "60",
        "short": "40",
        "extended": "160"
      },
      "extraChildrenMap": {
        "1": "0",
        "2": "1",
        "3": "2",
        "4": "3"
      }
    },
    "be2026Oct": {
      "minTariffCents": "668",
      "maxTariffCents": "3706",
      "kindkortingPerChildCents": "418",
      "b1UpperCents": "5589497",
      "b1CapCents": "2122",
      "b2UpperCents": "7997517",
      "b2CapCents": "2807",
      "b3StepIncomeCents": "370000",
      "b3StepTariffCents": "60",
      "lowIncomeFull25UpperCents": "2273703",
      "lowIncomeTaperStepCents": "5000",
      "fedDailyCapCents": "1730",
      "fedBaseRatePct": "45",
      "spMinIncomeCents": "420000",
      "spFull75UpperCents": "1972000",
      "spPhaseoutUpperCents": "2499000",
      "spTaperSpanCents": "527000",
      "maxIncomeCents": "100000000",
      "minDaysPerMonth": "1",
      "maxDaysPerMonth": "23",
      "maxMunicipalTenths": "90",
      "durationPctMap": {
        "full": "100",
        "half": "60",
        "short": "40",
        "extended": "160"
      },
      "extraChildrenMap": {
        "1": "0",
        "2": "1",
        "3": "2",
        "4": "3"
      }
    }
  },
  "nodes": [
    {
      "id": "isB1",
      "op": "logic.lte",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.b1UpperCents"
      ]
    },
    {
      "id": "isB2",
      "op": "logic.lte",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.b2UpperCents"
      ]
    },
    {
      "id": "b1RawCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.jointTaxableIncomeEur",
        "385",
        "1000000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "b1CappedCents",
      "op": "math.min",
      "args": [
        "$n.b1RawCents",
        "$p.b1CapCents"
      ]
    },
    {
      "id": "b2RawCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.jointTaxableIncomeEur",
        "380",
        "1000000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "b2CappedCents",
      "op": "math.min",
      "args": [
        "$n.b2RawCents",
        "$p.b2CapCents"
      ]
    },
    {
      "id": "b3ExcessRawCents",
      "op": "math.sub",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.b2UpperCents"
      ]
    },
    {
      "id": "b3ExcessCents",
      "op": "math.max",
      "args": [
        "$n.b3ExcessRawCents",
        "0"
      ]
    },
    {
      "id": "b3Steps",
      "op": "math.divRound",
      "args": [
        "$n.b3ExcessCents",
        "$p.b3StepIncomeCents"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "b3StepAddCents",
      "op": "math.mul",
      "args": [
        "$n.b3Steps",
        "$p.b3StepTariffCents"
      ]
    },
    {
      "id": "b3RawCents",
      "op": "math.add",
      "args": [
        "$p.b2CapCents",
        "$n.b3StepAddCents"
      ]
    },
    {
      "id": "b3CappedCents",
      "op": "math.min",
      "args": [
        "$n.b3RawCents",
        "$p.maxTariffCents"
      ]
    },
    {
      "id": "b2OrB3Cents",
      "op": "logic.if",
      "args": [
        "$n.isB2",
        "$n.b2CappedCents",
        "$n.b3CappedCents"
      ]
    },
    {
      "id": "baseFullDayCents",
      "op": "logic.if",
      "args": [
        "$n.isB1",
        "$n.b1CappedCents",
        "$n.b2OrB3Cents"
      ]
    },
    {
      "id": "lowIncExcessRaw",
      "op": "math.sub",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.lowIncomeFull25UpperCents"
      ]
    },
    {
      "id": "lowIncExcess",
      "op": "math.max",
      "args": [
        "$n.lowIncExcessRaw",
        "0"
      ]
    },
    {
      "id": "lowIncTaperSteps",
      "op": "math.divRound",
      "args": [
        "$n.lowIncExcess",
        "$p.lowIncomeTaperStepCents"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "lowIncPctRaw",
      "op": "math.sub",
      "args": [
        "25",
        "$n.lowIncTaperSteps"
      ]
    },
    {
      "id": "lowIncomeDiscountPct",
      "op": "math.max",
      "args": [
        "$n.lowIncPctRaw",
        "0"
      ]
    },
    {
      "id": "lowIncomeRetainPct",
      "op": "math.sub",
      "args": [
        "100",
        "$n.lowIncomeDiscountPct"
      ]
    },
    {
      "id": "afterLowIncomeCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseFullDayCents",
        "$n.lowIncomeRetainPct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "extraChildrenCount",
      "op": "lookup.exact",
      "args": [
        "$p.extraChildrenMap",
        "$in.qualifyingChildren"
      ]
    },
    {
      "id": "kindkortingCents",
      "op": "math.mul",
      "args": [
        "$n.extraChildrenCount",
        "$p.kindkortingPerChildCents"
      ]
    },
    {
      "id": "afterKindkortingRawCents",
      "op": "math.sub",
      "args": [
        "$n.afterLowIncomeCents",
        "$n.kindkortingCents"
      ]
    },
    {
      "id": "fullDayTariffCents",
      "op": "math.max",
      "args": [
        "$p.minTariffCents",
        "$n.afterKindkortingRawCents"
      ]
    },
    {
      "id": "durationPct",
      "op": "lookup.exact",
      "args": [
        "$p.durationPctMap",
        "$in.stayDuration"
      ]
    },
    {
      "id": "grossDailyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.fullDayTariffCents",
        "$n.durationPct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossMonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.grossDailyCents",
        "$in.daysPerMonth"
      ]
    },
    {
      "id": "annualDays",
      "op": "math.mul",
      "args": [
        "$in.daysPerMonth",
        "12"
      ]
    },
    {
      "id": "grossAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.grossMonthlyCents",
        "12"
      ]
    },
    {
      "id": "eligibleDailyCents",
      "op": "math.min",
      "args": [
        "$n.grossDailyCents",
        "$p.fedDailyCapCents"
      ]
    },
    {
      "id": "eligibleMonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.eligibleDailyCents",
        "$in.daysPerMonth"
      ]
    },
    {
      "id": "eligibleAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.eligibleMonthlyCents",
        "12"
      ]
    },
    {
      "id": "baseFedAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleAnnualCents",
        "$p.fedBaseRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isSingleParentFlag",
      "op": "logic.eq",
      "args": [
        "$in.singleParentTax",
        "1"
      ]
    },
    {
      "id": "meetsSpMinIncome",
      "op": "logic.gte",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.spMinIncomeCents"
      ]
    },
    {
      "id": "belowSpPhaseout",
      "op": "logic.lt",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.spPhaseoutUpperCents"
      ]
    },
    {
      "id": "spIncomeInWindow",
      "op": "logic.and",
      "args": [
        "$n.meetsSpMinIncome",
        "$n.belowSpPhaseout"
      ]
    },
    {
      "id": "spEnhancedEligible",
      "op": "logic.and",
      "args": [
        "$n.isSingleParentFlag",
        "$n.spIncomeInWindow"
      ]
    },
    {
      "id": "spFullZone",
      "op": "logic.lte",
      "args": [
        "$in.jointTaxableIncomeEur",
        "$p.spFull75UpperCents"
      ]
    },
    {
      "id": "spFullSuppAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleAnnualCents",
        "30",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "spDiffRawCents",
      "op": "math.sub",
      "args": [
        "$p.spPhaseoutUpperCents",
        "$in.jointTaxableIncomeEur"
      ]
    },
    {
      "id": "spDiffPosCents",
      "op": "math.max",
      "args": [
        "$n.spDiffRawCents",
        "0"
      ]
    },
    {
      "id": "spTaperFactor",
      "op": "math.mul",
      "args": [
        "30",
        "$n.spDiffPosCents"
      ]
    },
    {
      "id": "spTaperDenom",
      "op": "math.mul",
      "args": [
        "100",
        "$p.spTaperSpanCents"
      ]
    },
    {
      "id": "spTaperSuppAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleAnnualCents",
        "$n.spTaperFactor",
        "$n.spTaperDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "spRawSuppAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.spFullZone",
        "$n.spFullSuppAnnualCents",
        "$n.spTaperSuppAnnualCents"
      ]
    },
    {
      "id": "enhancedSupplementAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.spEnhancedEligible",
        "$n.spRawSuppAnnualCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "municipalSavingAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseFedAnnualCents",
        "$in.municipalSurtaxPct",
        "1000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalFedAnnualCents",
      "op": "math.add",
      "args": [
        "$n.baseFedAnnualCents",
        "$n.enhancedSupplementAnnualCents"
      ]
    },
    {
      "id": "totalTaxSavingAnnualCents",
      "op": "math.add",
      "args": [
        "$n.totalFedAnnualCents",
        "$n.municipalSavingAnnualCents"
      ]
    },
    {
      "id": "monthlyTaxSavingCents",
      "op": "math.divRound",
      "args": [
        "$n.totalTaxSavingAnnualCents",
        "12"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netMonthlyCents",
      "op": "math.sub",
      "args": [
        "$n.grossMonthlyCents",
        "$n.monthlyTaxSavingCents"
      ]
    },
    {
      "id": "netAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.grossAnnualCents",
        "$n.totalTaxSavingAnnualCents"
      ]
    },
    {
      "id": "effectiveNetDailyCents",
      "op": "math.divRound",
      "args": [
        "$n.netMonthlyCents",
        "$in.daysPerMonth"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossPos",
      "op": "logic.gt",
      "args": [
        "$n.grossAnnualCents",
        "0"
      ]
    },
    {
      "id": "safeGrossDenom",
      "op": "logic.if",
      "args": [
        "$n.grossPos",
        "$n.grossAnnualCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "effectiveSubsidyBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxSavingAnnualCents",
        "10000",
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveSubsidyBps",
      "op": "logic.if",
      "args": [
        "$n.grossPos",
        "$n.effectiveSubsidyBpsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "spRateNum",
      "op": "math.mul",
      "args": [
        "3000",
        "$n.spDiffPosCents"
      ]
    },
    {
      "id": "spTaperExtraBps",
      "op": "math.divRound",
      "args": [
        "$n.spRateNum",
        "$p.spTaperSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "spExtraBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.spFullZone",
        {
          "int": "3000"
        },
        "$n.spTaperExtraBps"
      ]
    },
    {
      "id": "spExtraBps",
      "op": "logic.if",
      "args": [
        "$n.spEnhancedEligible",
        "$n.spExtraBpsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fedEffectiveRateBps",
      "op": "math.add",
      "args": [
        "4500",
        "$n.spExtraBps"
      ]
    }
  ],
  "outputs": [
    {
      "id": "baseFullDayCents",
      "ref": "$n.baseFullDayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "lowIncomeDiscountPct",
      "ref": "$n.lowIncomeDiscountPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "afterLowIncomeCents",
      "ref": "$n.afterLowIncomeCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "kindkortingCents",
      "ref": "$n.kindkortingCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fullDayTariffCents",
      "ref": "$n.fullDayTariffCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "durationPct",
      "ref": "$n.durationPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "grossDailyCents",
      "ref": "$n.grossDailyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "grossMonthlyCents",
      "ref": "$n.grossMonthlyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "grossAnnualCents",
      "ref": "$n.grossAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "eligibleDailyCents",
      "ref": "$n.eligibleDailyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "eligibleAnnualCents",
      "ref": "$n.eligibleAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "baseFedAnnualCents",
      "ref": "$n.baseFedAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "spEnhancedEligible",
      "ref": "$n.spEnhancedEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "enhancedSupplementAnnualCents",
      "ref": "$n.enhancedSupplementAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "municipalSavingAnnualCents",
      "ref": "$n.municipalSavingAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalTaxSavingAnnualCents",
      "ref": "$n.totalTaxSavingAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "monthlyTaxSavingCents",
      "ref": "$n.monthlyTaxSavingCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "netMonthlyCents",
      "ref": "$n.netMonthlyCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "netAnnualCents",
      "ref": "$n.netAnnualCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveNetDailyCents",
      "ref": "$n.effectiveNetDailyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveSubsidyBps",
      "ref": "$n.effectiveSubsidyBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "fedEffectiveRateBps",
      "ref": "$n.fedEffectiveRateBps",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netMonthlyCents",
          "grossDailyCents",
          "monthlyTaxSavingCents",
          "netAnnualCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "oct-default-mid-50k",
      "oct-low-income-22k-25pct-floor",
      "oct-zero-income-floor",
      "oct-exact-t25-boundary-22737-03",
      "oct-taper-24pct-22737-04",
      "oct-taper-1pct-23937-03",
      "oct-taper-0pct-23937-04",
      "oct-exact-half-cent-31000",
      "oct-b1-cap-boundary-55894-97",
      "oct-b2-start-55894-98",
      "oct-b2-two-children-70k",
      "oct-b2-cap-79975-17",
      "oct-b3-first-step-79975-18",
      "oct-b3-90k-half-day-60pct",
      "oct-b3-max-cap-140k",
      "oct-four-children-kindkorting-floor",
      "oct-short-stay-40pct-50k",
      "oct-extended-stay-160pct-50k",
      "oct-municipal-surtax-7pct-140k",
      "oct-single-parent-full-75pct-19720",
      "oct-single-parent-degressive-22000",
      "oct-single-parent-below-4200-ineligible",
      "oct-single-parent-at-24990-phaseout",
      "jan-period-low-income-19978-53-floor",
      "jan-period-taper-1pct-21178-53",
      "jan-period-b1-cap-54125-08",
      "jan-period-b3-90k-half-day-60pct",
      "jan-period-two-children-max-cap-140k",
      "oct-low-income-15k-2days-halfcent"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
