# Saved Prompts

Repository of reusable prompts for the ZenFeed project.

## How to save a prompt

To save a prompt, start your message with `/save-prompt`.

Prompts are saved as Markdown files using collision-resistant filenames:

`YYYYMMDD-HHMMSS-short-description.md`

## Prompt Catalog

| Prompt | Description |
|---|---|
| [20261029-190400-docs-backlog-audit.md](20261029-190400-docs-backlog-audit.md) | Audit of the project proposal vs. docs/mvp.md v0.2 and docs/backlog; fixes inconsistencies (read-only on GitHub). |
| [20261029-201700-zf-01-repo-ci-conventions.md](20261029-201700-zf-01-repo-ci-conventions.md) | Implementation of ZF-01: GitHub Actions CI, CONTRIBUTING, PR template, README/DEVELOPMENT fixes (local branch, no commit). |
| [20261029-192821-zf-04-pilot-pages-annotation.md](20261029-192821-zf-04-pilot-pages-annotation.md) | Implementation of backlog issue ZF-04: 6 pilot pages, manual block annotations and a reusable measurement template (docs/testing/pilot/). |
| [20261102-213706-zf-07-segmentation-evaluation.md](20261102-213706-zf-07-segmentation-evaluation.md) | Implementation of backlog issue ZF-07: measure DOM extractor segmentation on the pilot pages and prepare a go/no-go proposal and scope-freeze draft (docs/testing/pilot/). |
| [20261104-132900-zf-24-categories-decision.md](20261104-132900-zf-24-categories-decision.md) | Preparation of backlog issue ZF-24: draft of topic and tone categories with annotator-usable definitions and decision points (docs/kategorie-mvp.md; the team decides). |
| [20261104-161800-zf-26-voice-decision.md](20261104-161800-zf-26-voice-decision.md) | Preparation of backlog issue ZF-26: draft decision on the historical personality or voice preset, voice licence verification and the "synthetic voice" label wording (docs/hlas-a-oznaceni.md; the team decides). |
| [20261104-165700-zf-27-evaluation-methodology.md](20261104-165700-zf-27-evaluation-methodology.md) | Preparation of backlog issue ZF-27: draft evaluation methodology (evaluable case, preference respect, raters, CS/EN ratio, tuning/final split; docs/testing/metodika-hodnoceni.md; the team decides). |
| [20261113-094800-zf-13-ui-test-checklist.md](20261113-094800-zf-13-ui-test-checklist.md) | Preparation of backlog issue ZF-13: UI and integration regression checklist for milestone M2 and a bug log (docs/testing/checklist-m2.md, docs/testing/evidence-chyb.md; no test results are filled in by the agent). |
| [20261113-160600-zf-10-b001-box-count.md](20261113-160600-zf-10-b001-box-count.md) | Investigation and fix of bug B-001 from the ZF-13 manual run: box count vs. number of `data-zenfeed-hidden` elements on W1; decides whether it is by design (fix the docs and checklist) or a code bug (fix with a test); no commit. |
| [20261113-162800-zf-11-b002-repeat-analysis-count.md](20261113-162800-zf-11-b002-repeat-analysis-count.md) | Investigation and fix of bug B-002 from the ZF-13 manual run: popup says "Skryté bloky: 0 z N" after a repeated analysis although a block is hidden (UI-35); verify the cause, fix the message with a test; no commit. |
| [20261113-165700-zf-32-user-interviews.md](20261113-165700-zf-32-user-interviews.md) | Preparation of backlog issue ZF-32: interview guide, recruitment and consent sheet, note template and empty report template for 5–8 user interviews (docs/testing/rozhovory/; no invented findings, no personal data in the repo). |
| [20261117-141500-zf-18-e2e-regression.md](20261117-141500-zf-18-e2e-regression.md) | Implementation of backlog issue ZF-18 (M3): audit what exists, run the e2e and regression checks the environment allows, add the M3 regression checklist, privacy audit and TTS fallback check; no invented results, no commit. |
| [20261121-200100-zf-19-final-test-set.md](20261121-200100-zf-19-final-test-set.md) | Preparation of backlog issue ZF-19: 24-page final test set (6 types x 4, CS:EN 12:12), licence verification, tuning/final split, block lists and empty blind annotation templates for the two human raters (docs/testing/finalni-sada/; the agent does not annotate; two stages with human approval in between). |
| [20261128-201300-zf-19-llm-annotator-a.md](20261128-201300-zf-19-llm-annotator-a.md) | Annotation of the ZF-19 final test set by an LLM agent in the role of rater A (docs/testing/finalni-sada/anotace-A-surova.csv); blind to the other rater and the classifier; provenance file required; no commit. |
| [20261129-100200-zf-33-user-test.md](20261129-100200-zf-33-user-test.md) | Preparation and later evaluation of backlog issue ZF-33: prototype test with 3–5 users (readiness check, materials, evaluation of real records only; staged with human approval; no simulated participants; no commit). |
| [20261129-204600-zf-22-docs-install-limitations.md](20261129-204600-zf-22-docs-install-limitations.md) | Backlog issue ZF-22: verify and update the README, architecture diagram, API docs and known limitations against the code, and prepare the install check by a team member who did not write the guide (staged with human approval; documentation only; no commit). |
