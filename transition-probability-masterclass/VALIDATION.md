# Release 01 validation — initial evidence and observed-count chapter
Date: 2 January 2027. Scope: teaching calculations and first installment; later chapters not implemented.

## Results
- **PASS**: 20 named automated numeric tests, including 1,000 randomly generated valid 3-state matrices (with maximum likelihood and posterior means) and 20 cycles each. Tests cover exact row estimates, structural zeros, unobserved rows, forbidden observations, invalid counts, missing outcomes and all-missing/no-data edge cases, expected flows, absorbing death, nonnegative occupancy, conservation, posterior Dirichlet moments and covariance, historical published case arithmetic, and matrix validation.
- **PASS**: independent Python exact-rational matrix powers for the full 21-row trajectory; SciPy beta marginal posterior moments, exact cross-covariances, independent score interval inversion, exhaustive rounding-compatible integer reconstruction of Townsley Table 5, source row normalization and missing-data bounds.
- **PASS**: JavaScript syntax checks and unique HTML IDs / internal anchor check.
- An initial strict test caught JavaScript negative zero for off-diagonal covariance with a forbidden outcome; engine normalized structural zeros explicitly, then reran full numerical and independent reference tests.
- Local Playwright end-to-end test exists but could not start: this environment's /usr/bin/chromium wrapper points to a missing executable and no Playwright browser binary was available. This is a tooling limitation, not a browser test pass. Verify deployed interactive page separately. Source of truth: test-results.txt and actual browser evidence where recorded.

## Key known answers
100 initially Mild; default rows (70,25,5) and (10,70,20), cycle 1 = [70,25,5], cycle 2 = [51.5,35,13.5]; mass = 100. A missingness row [65,20,5] plus 10 unknown has complete-case TP Severe = 20/90 and marginal bound [0.20,0.30]. For count [20,0,0], symmetric prior 1 gives mean [21,1,1]/23. Historical HIV state A vignette row [1251,350,116,17] sums to 1734; rounded CRC example n=600 gives unique compatible [17,25,558].

## Scientific limitations
All interactive inputs are synthetic. Numerical verification does not demonstrate clinical validity, representativeness, or appropriateness of a model for any drug. Published examples are illustrative source-anchored case notes, not an independent review of HTA dossiers; see SOURCES.md. Exact original study IPD was not used. A simple MLE assumes paired, same-interval observations; conditional complete-case estimates require observation assumptions. Independent Dirichlet-row sampling does not assure correct joint uncertainty across rows and time, especially with repeated patients; this chapter shows posterior moments, not full PSA. Beyond-observed-time constant probabilities are explicitly hypothetical. End-of-cycle destinations must not be treated as counts of all intermediate events.

**Initial release verdict: numerical PASS; browser validation pending if executed on a deployed environment. No claim of full clinical or autonomous validation.**
