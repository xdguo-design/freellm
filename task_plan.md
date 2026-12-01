# FreeLLM project improvement implementation

## Objective
Complete the approved repository improvements: fix reliability and performance contracts; make freshness reporting source-aware and truthful; shrink the all-model directory page without sacrificing useful records; make SEO generation checks reproducible and detect stale managed output; add practical scenario discovery; explain ranking inputs and avoid implying behavioral personalization while behavior data is empty. Preserve the static architecture and the current manual verification/privacy model.

## Guardrails
- Preserve current user changes, including the unrelated untracked `Temp/` and AdSense review document.
- Do not manufacture `lastVerifiedAt`, relax freshness thresholds, or publish runtime availability claims from catalog-only observations.
- Do not add custom user-level analytics; follow the existing Vercel pageview-only analytics design.
- Keep generated output deterministic and regenerate only outputs whose source generator changed.
- Do not deploy or push. Run tests/checks locally and report live-only verification limits.

## Work packages
1. [x] First reliability batch: fail model catalog scans on partial source errors; unify home HTML budget; resolve/cache/probe the actual homepage data asset; regenerate fingerprinted assets.
2. [x] Model directory size: remove repeated hidden card markup and restyle the existing table rows in-place, keeping 45 models/page and exact IDs while bringing all output under 340 KiB.
3. [x] Freshness and provenance: health gates now consume complete, recent official source scan evidence checked against the tracked source registry; human offer `lastVerifiedAt` remains separate. Failures, truncation, malformed evidence, substituted/missing sources, and stale evidence fail closed.
4. [x] SEO builder reliability: honor injected data directories consistently, detect stale safe manifest-managed pages in `--check`, validate malformed manifest data, and preserve bounded safe cleanup.
5. [x] Scenario discovery: improve static model-directory quick paths for supported evidence-backed scenarios (long context, image/audio modality, mainland-region availability); do not label models as coding specialists without a sourced task-capability field.
6. [x] Ranking transparency: expose score factors/methodology; because behavior data is empty, ensure the UI does not suggest the behavioral component has real user signals. Keep existing privacy contract.
7. [x] Full validation/review: unit and integration suite, generators in check mode, static asset fingerprints, budget gates, repository diff review; distinguish local verification from network/deployment-only checks.

## Task details and acceptance commands
### Package 2 — model directory size
1. Add a regression asserting every generated `models/all/**/index.html` is <= 340*1024 bytes using current full production data, and retain tests for pagination, filter attributes/JS, no-JS table semantics, canonical/JSON-LD and row contents.
2. Run `pytest tests/test_model_pages.py tests/test_seo_pages.py tests/test_site_health.py -q` and record the budget test failing for the correct oversize reason before rendering edits.
3. Reduce repeated per-row payload or safely share only redundant static payload. Do not lower `MODELS_PER_PAGE` as the primary remedy or raise the 340 KiB budget. Maintain keyboard and screen-reader behavior.
4. Run `python scripts/build_seo_pages.py --data data/offers.json --output . --site-url https://freellm.top`, then `python scripts/build_seo_pages.py --data data/offers.json --output . --site-url https://freellm.top --check`; expected `current SEO output` and every model page under budget.

### Package 3 — source-aware freshness
1. Add deterministic health-report unit cases for fresh/stale/failed/unavailable model-source observation, and distinct manual offer verification dates; tests must prevent substituting observation timestamps for `lastVerifiedAt`.
2. Trace existing `.tmp/model-audit/fresh-models.json` production and `data/daily-log/*` schemas. Use a source-specific health artifact with explicit status/provenance, not third-party daily-log records for official catalog freshness. A scan containing any failures cannot claim full catalog freshness.
3. Preserve the 7-day policy. A valid fully successful source snapshot may establish catalog observation freshness without rewriting published `data/models.json` or asserting runtime availability. Offers continue to be gated by manual verification dates.
4. Wire the daily-check workflow to save/report source health for the gate; local `site_health` must explain missing observation evidence separately from stale manual facts.
5. Run `pytest tests/test_site_health.py tests/test_model_catalog.py tests/test_workflow.py -q` and YAML/workflow contract checks.

### Package 4 — SEO builder checkability
1. Add tests for injected `data_dir` isolation and `--check` detecting an extra obsolete manifest-managed route, while ignoring unsafe manifest paths and unrelated files.
2. Change the narrow data-loading seams to accept/pass an explicit build context/path instead of reading global `ACCESS_DATA_DIR`; preserve public function signatures where consumers require them.
3. Make check mode compare both expected generated outputs and current safe manifest entries; report stale paths without deleting files in check mode.
4. Verify normal build still cleans only safe retired pages after writing current pages, then run SEO/model/provider/endpoint latency tests and the generator check.

### Package 5 — scenario discovery
1. Add tests against current sourced catalog fields for the scenario entry points/filters (long context, image/audio modality, regional access), including a missing-data/empty-result path.
2. Add a compact scenario affordance to the current model directory and derive matches only from its already-catalogued modality/context/access fields; do not invent provider capabilities and keep a browse-all fallback.
3. Add accessible names/pressed states and preserve filtering, sorting, pagination if present, bilingual labels, source links and no-JS baseline.
4. Generate changed HTML from the builder and run model-page, SEO, E2E static contract tests and internal-link checks.

### Package 6 — ranking transparency
1. Add a fixture with empty behavior data and assert the ranked artifact/UI does not claim measured user preference or active behavioral personalization.
2. Explain published factors and weights in a user-facing methodology section. Since `ranking-behavior.json` currently has no items, label the behavior input as neutral/no data; do not change rankings by changing weights as part of UI transparency.
3. Preserve the pageview-only analytics design. Run ranking tests, generated-artifact `--check`, homepage build check and UI contracts.

### Package 7 — final validation
Run `python -m unittest discover -s tests -v`, `node --test tests/ranking.test.ts`, `node scripts/generate_ranking.ts --check`, `python scripts/build_static.py --check`, `python scripts/build_seo_pages.py --data data/offers.json --output . --site-url https://freellm.top --check`, `python scripts/check_internal_links.py`, `python scripts/site_health.py --report site-health-report.json`, and `git diff --check`. Do not overwrite or add the report to version control unless it is already a tracked build artifact. Investigate failures; run only local/offline checks if a command performs live-network checks and disclose any unrun live/deploy-only validation.

## Current phase
Packages 1-6 are implemented. Package 5 gained a browser-level regression after review exposed that nonmatching rows were not hidden; package 6 publishes all configured weights and behavior-neutral semantics. All packages and independent reviews are complete. Final verification results and the intentionally failing freshness gate are recorded in progress.md; full unittest failures were compared by exact name against clean HEAD.
