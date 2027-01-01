# Oncology Survival Modelling Masterclass: diagnostic extension

Date: 1 January 2027

## Scope and decision

Extend the existing 13-section teaching application with four new sections. Preserve original chapter numbering/deep links, existing model logic and the original cohort engine's monthly end-of-cycle progression convention. The only changes to the original engine are returning initial N and the early progression cutoff for audit and using a numerically stable competing-exit expression (`expm1`), including nonzero very small rates.

The extension is inspired by the practical diagnostic approach in [TreeAge's article](https://www.treeage.com/healthcare-modeling/understanding-health-economic-models/). It uses original worked examples and code and is informed by [ISPOR-SMDM transparency/validation guidance](https://pubmed.ncbi.nlm.nih.gov/22999134/) and [AdViSHE](https://pubmed.ncbi.nlm.nih.gov/26660529/).

## Added functions

| Section | Implementation | Purpose |
|---|---|---|
| 13 | Reconstruct opening PF, cause-specific first exits, cumulative counts, opening-tunnel deaths, survivor destinations, and closing tunnels; CSV register | Find errors that aggregate cohort conservation can miss |
| 14 | Copy the same synthetic observed curve points, continue STM assumptions, extend PSM with separate hazard shapes, plot PFS/OS and interval-average hazards; common state rewards, CSV curves | Demonstrate long-term structural uncertainty without confounding historical fit |
| 15 | Five cases: clean reference, duplicate progression, misallocated exits, incorrect tunnel, lost cohort | Identify error mechanisms and repairs |
| 16 | Evidence-specific verification/validation workflow and 11-item editable reviewer checklist, CSV export | Record status, evidence and unresolved issues; not an accreditation tool |

## Verification results before publication

Commands (from this folder):

```bash
node tests.mjs
node diagnostics-tests.mjs
node diagnostics-dom-tests.mjs
```

| Test level | Result |
|---|---|
| Original regression suite | 15/15 pass |
| New numerical regression suite | 17/17 pass |
| Emulated-DOM interaction suite | 8/8 pass |
| HTML checks | 17 chapter anchors; 110 unique IDs; all label targets found |
| Default 24-month live cohort | 686 check instances across 25 rows; no failures |
| 60-month diagnostic synthetic cohort | 1,694 check instances across 61 rows; no failures |
| Long horizon and extremes | six 120-month runs including constant, duration, history, zero and high risks; no audit failures |
| Independent numerical benchmark | constant-PPS cohort matches a closed-form sum of progression inflows and subsequent survival |
| Fault injection | all four fault mechanisms detected, plus clean control; three faults preserve aggregate cohort size |
| Invalid tail test | PFS exceeds OS first at month 30 in the incompatible-tail preset; invalid PSM rewards withheld |
| Default comparative scenario | identical observed PFS and OS at every month through month 12 |

An actual Chromium executable was unavailable in the local execution environment (the system wrapper points to a missing binary). DOM event handling and exports were exercised with an emulated DOM, not a visual browser. Browser layout and MathJax CDN rendering were not verified locally.

## Deployment cache handling

The first GitHub Pages deployment exposed a stale asset issue when reloading the previously opened URL: the new HTML displayed 17 sections, but the existing browser retained the preceding JavaScript module. Versioned stylesheet and module URLs were added so the HTML, diagnostic interface and numerical engine are loaded as a matching version. All three local regression suites were rerun successfully after this change.

## Reproducible illustrative outcome comparison

With a 60-month horizon, 12-month common synthetic observation window, exponential PSM tails (shape 1), monthly PF cost GBP 1,000, PD cost GBP 1,500, PF utility 0.8 and PD utility 0.6, independently integrating the monthly grid gives:

| Per starting patient | STM | PSM | PSM minus STM |
|---|---:|---:|---:|
| PF months | 8.3371 | 8.3371 | 0.0000 |
| PD months | 7.3580 | 6.5598 | -0.7982 |
| Undiscounted LYs | 1.3079 | 1.2414 | -0.0665 |
| Undiscounted QALYs | 0.9237 | 0.8838 | -0.0399 |
| Undiscounted state costs (GBP) | 19,374.07 | 18,176.84 | -1,197.24 |

Differences are model-structure sensitivities for a single hypothetical population, not treatment effects or ICERs. Rounded displayed differences are calculated using unrounded values.

## Important limitations

- Clinical evidence is not fitted; observed-period agreement is imposed from a synthetic STM and is not empirical validation.
- The PSM shifted power-law tail is illustrative, not a general Weibull fitting module. Hazard comparison uses monthly interval-average rates for both structures.
- PSM ordering is checked on the monthly grid. A real analysis should also check finer intervals and clinical plausibility, assess data support, uncertainty and independent survival/event evidence.
- The original cohort model defers mortality from new progressors until their next full monthly PD interval. No change to this timing decision was made.
- State rewards are trapezoidal, undiscounted and exclude event costs, treatment exposure and acquisition costs. The implementation is not a complete cost-effectiveness model.
- The audit compares intended equations with the trace, not independent patient data. It cannot establish face, cross or external validity of an actual clinical model.
- The educational checklist is original, not a reproduction or completion of formal AdViSHE. No patient-level histories were manufactured; this is a cohort model.

## Decision guide extension, 1 January 2027

The preceding results describe the original diagnostic release. The extension preserves anchors c0 through c16 and adds c17 through c19, with 20 chapter anchors and 139 unique static IDs.

- Numerical checks passed for the existing 15 model tests and 17 diagnostic tests.
- The added decision tests cover 26 possible death splits and 3,952 combinations of treatment count, proposed PD allocation and stopping rule, including incompatible inputs and clamping to feasible bounds. They also check both survival pairings and evidence branches.
- Ten simulated DOM interaction checks passed. These include the six image placements, SVG source links, decision switches, infeasible exposure warning and timeline controls. The pathway image is reused in chapters 6 and 18.
- Default SVGs were rendered separately and inspected. Local simulated DOM tests do not exercise browser PNG downloads or clinical validity.
- Examples use constructed cohorts. The separate CheckMate 025 illustration is attributed in chapter 17. The guide is a teaching aid, not an appraisal rule.
