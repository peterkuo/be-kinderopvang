# AGENTS — `be-kinderopvang`

- Read `docs/LAW-SPEC.md`, `docs/HANDOFF.md`, and `docs/KNOWLEDGE.md` before modifying calculation rules or UI.
- `tools/calculator-kit/descriptor.json` is the single source of truth for all statutory formulas; never hardcode duplicate tariff math outside `descriptor.json` / `calc-descriptor.js`.
- After editing `descriptor.json` or `tools/oracles/index.json`, re-compile via `node C:\projects\webApp\webapp-kit\tools\upgrade-fleet.mjs --apps be-kinderopvang --rebuild-offline --verify --smoke`.
- Preserve strict opt-in `localStorage` (zero writes before `#saveInputsOptIn` is enabled), clean share without summary unless `#shareIncludeScenarioBtn` is ON, static `#traceRuleVal` = `—`, and R266 retraction.
