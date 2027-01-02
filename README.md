# HEOR Interactive Labs

A growing collection of interactive, browser-based learning tools for **health economics and outcomes research (HEOR)** and **health technology assessment (HTA)**.

The focus is **learning by seeing and doing**: change model assumptions, follow calculations, inspect fitted and extrapolated curves, and see how methodological choices affect health economic models.

## New: Transition Probability Masterclass

**[Open Part 01](https://kareemelfass.github.io/HEOR-Interactive-Labs/transition-probability-masterclass/)** — an incremental, research-led series on evidence sources, methods, and rigorous verification. The opening reviews a historical sample of 28 NICE state-transition models, and the first chapter develops observed-count transition matrices, missingness, joint uncertainty, real published examples, and reproducible numerical checks. Later chapters are explicitly planned, not completed. The existing survival curve lab is preserved.

[Source, evidence log and validation](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/transition-probability-masterclass)

## New interactive tutorials: practical modelling pitfalls

- **[Survival curves to transition probabilities](https://kareemelfass.github.io/HEOR-Interactive-Labs/survival-transition-probability-lab/)**: Turn S(t) into a TP for every Markov cycle, see the error of one fixed TP from the median, and convert rates to probabilities.
- **[Odds ratio versus risk ratio](https://kareemelfass.github.io/HEOR-Interactive-Labs/odds-ratio-risk-ratio-lab/)**: Explore baseline risk and convert a compatible odds ratio to absolute risk.
- **[Relative versus absolute benefit](https://kareemelfass.github.io/HEOR-Interactive-Labs/relative-absolute-benefit-lab/)**: Compare the same relative effect across different baseline risks and event-related QALY losses.
- **[Median versus mean survival](https://kareemelfass.github.io/HEOR-Interactive-Labs/median-mean-survival-lab/)**: Change the survival tail and horizon while keeping both medians fixed.
- **[Expected net benefit versus CEAC](https://kareemelfass.github.io/HEOR-Interactive-Labs/psa-expected-value-ceac-lab/)**: Explore paired PSA draws, the cost-effectiveness plane, CEAC and expected incremental net benefit.
- **[Treatment duration versus PFS](https://kareemelfass.github.io/HEOR-Interactive-Labs/treatment-duration-pfs-lab/)**: Compare treatment stopping patterns and drug acquisition costs under identical PFS.
- **[MAIC effective sample size](https://kareemelfass.github.io/HEOR-Interactive-Labs/maic-effective-sample-size-lab/)**: Change weights and inspect effective sample size and weight concentration.

---

## Featured: Cost-effective in only 30% of runs?

**[Open the interactive PSA tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/psa-net-benefit-lab/)**

Compare average net benefit and the share of runs favouring a new treatment. Change the value per QALY, extra costs, and the mix of ten illustrative runs.

---

## Featured: When Markov Models Need Memory

**[Open the interactive Markov memory tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/markov-memory-lab/)**

Compare a memoryless Markov model and a tunnel-state model in a synthetic first-recurrence example. Change inputs, inspect the recurrence curves and worked table, and see how the timing of recurrence affects incremental net monetary benefit.

---

## Featured: Understanding QALYs

**[Open the interactive QALY tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/qaly-lab/)**

An 18-chapter learning pathway from TTO, standard gamble, VAS and DCE to preference-based scoring, the published Egyptian EQ-5D-5L value set, patient trajectories, trial-based QALYs, decision trees, Markov and partitioned survival models, toxicity, ageing, discounting, ICER and net monetary benefit. Fifteen interactive experiments, MathJax equations, worked examples, methodological caveats and knowledge checks.

**[Browse the source](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/qaly-lab)**

---

## Featured: Collapsibility and Non-collapsibility in Biostatistics and HEOR

**[Open the interactive tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/collapsibility-lab/)**

Fourteen chapters with MathJax equations, shared interactive risk and survival examples, conditional and marginal HRs, MAIC/STC/ML-NMR, survival transformations, treatment waning, LYs/QALYs/ICERs, CSV export and knowledge checks. Includes 11 methodological references.

**[Browse the source](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/collapsibility-lab)**

---

## Featured: Thinking in Hazards

**[Open the Thinking in Hazards interactive tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/thinking-in-hazards/)**

A comprehensive 36-chapter tutorial for biostatistics and HEOR, with numerical examples, nine interactive calculators, and practical applications of hazards and hazard ratios in survival analysis and economic modelling. Topics include baseline hazards, proportional and non-proportional hazards, causal interpretation, marginal and conditional effects, average hazards, competing risks, survival extrapolation, treatment waning and transition probabilities.

**[Browse the source](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/thinking-in-hazards)**

---

## Featured: Average Hazard, A Plain-Language Tutorial

**[Open the Average Hazard interactive tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/average-hazard-lab/)**

A short, easy-language tutorial that builds average hazard from a speedometer and odometer analogy. It covers hazard, cumulative hazard and survival, the time-average hazard over any window, and the person-time weighted average (events per person-year, as in the average hazard with survival weight). It shows how to calculate the average from event data with the Nelson-Aalen estimator, why a Kaplan-Meier based version comes out slightly higher in small samples, how to read the number, and how to convert a study risk into model cycle probabilities.

- Explore a hazard curve with an adjustable window and see the four readouts: cumulative hazard, time-average hazard, person-time weighted average and event-free chance
- Edit event and at-risk counts to compare Nelson-Aalen and Kaplan-Meier averages
- Follow a worked example from a 5-year risk to 1-year and 3-month cycle probabilities
- Review common mistakes, an R snippet and a three-question quick check
- MathJax equations, with references to Bull and Spiegelhalter (1997), Uno and Horiguchi (2023) and others
- All interactive data are illustrative, and the risk-set sizes in the Bull and Spiegelhalter style example are inferred from published step sizes

**[Browse the source](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/average-hazard-lab)**

---

## Featured: QALYs, DALYs, HALYs and PALYs Interactive Tutorial

**[Open the QALY, DALY, HALY and PALY interactive tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/adjusted-life-years-lab/)**

An interactive teaching site grounded in four methodological papers (Turner et al. 2026; Moreno-Ternero et al. 2023; Ademi et al. 2021 and 2025) and published applications. The foundations use one reconciled patient history, and each metric chapter builds its equation from the underlying problem, with multiple worked calculations and detailed interpretation. The HALY module derives its formula from attained health and reference shortfalls and provides an adjustable health-budget diagram plus same-reference and different-reference comparisons. Applied HEOR studies and methodological pitfalls remain in each chapter.

- Read a new fundamentals chapter demystifying all four metrics and their definitions
- Start each metric chapter with what it measures, how it is calculated, and what the result means
- Change health utility, duration and discounting to calculate QALYs
- Calculate YLL, YLD and DALY burden from explicit mortality and disability assumptions
- Vary HALY parameter α and reference lifetimes to see when rankings change
- Build PALY productivity indices from absenteeism, presenteeism and workforce participation
- Recreate the same five-year 100-person cohort and compare all outcomes
- Inspect every annual calculation, full equation and health-loss reconciliation
- Export the cohort to CSV and check learning with explained quiz answers
- Published HEOR examples for all four metric chapters, with study-specific citations and caveats
- All interactive data are illustrative, with the distinction between finite-horizon shortfall and standard reference-based YLL

**[Browse the source](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/adjusted-life-years-lab)**

---

## Featured: RMST and AFT Interactive Lab

**[Open the RMST and Accelerated Failure Time tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/rmst-aft-lab/)**

A single, fully observed illustrative oncology survival example is used throughout to explain the difference between **restricted mean survival time (RMST)** and **accelerated failure time (AFT)**. Set a survival horizon or a time multiplier and see the survival curves, every area-under-the-KM calculation, the patient-level capped-time check, the AFT quantile ratios, and the HEOR calculator update together.

- One dataset, synchronous RMST and AFT calculations
- Interactive Kaplan–Meier survival curves with shaded restricted areas
- Step-by-step RMST interval table and full numerical formulas
- Time-ratio interpretation, AFT coefficient, survival-function identity and limitations
- Life-years, discounted QALYs, ICER and net monetary benefit
- Verified economic-evaluation examples from Lueza et al. (2016), Amdahl et al. (2016) and Brinkmann et al. (2025)
- CSV export, conceptual checks and methodological safeguards

**[Browse the complete source](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/rmst-aft-lab)**

---

## Featured: HTA for Medical Devices, Interactive Companion

**New companion lab:** *What Is Different When Conducting HTA for Medical Devices?*

**[Open the HTA for Medical Devices interactive website](https://kareemelfass.github.io/HEOR-Interactive-Labs/medical-devices-hta/)**

[View the full source code and QR assets in this repository](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/medical-devices-hta)

A mobile-first reference with **nine sections**, worked calculations, quizzes, interactive charts and calculators, and 17 cited references. Topics include:

- WHO device definition and regulatory classes
- Discounting of up-front device costs
- Propensity scores and counterfactual effects
- Device-specific economic evaluation guidelines
- Economies of scale and capacity constraints
- NPV and IRR for hospital investment decisions
- Annuity, depreciation and capital-cost double counting
- Transferability of international real-world evidence

---

## Featured: Oncology Survival Modelling Masterclass

**[Open the Oncology Survival Modelling Masterclass](https://kareemelfass.github.io/HEOR-Interactive-Labs/oncology-survival-masterclass/)**

A 20-section advanced tutorial from PFS, TTP and competing hazards to explicit state transitions, PPS tunnel states and progression-history dependence. The [model choice guide](https://kareemelfass.github.io/HEOR-Interactive-Labs/oncology-survival-masterclass/#c17) includes nine examples and downloadable interactive diagrams covering death pathways, treatment exposure and paired survival histories. The diagnostics extension includes full cycle-flow reconciliation, paired synthetic PSM-versus-STM extrapolation and implied hazards, hypothetical state rewards, interactive fault-finding challenges, and an exportable independent validation register. All inputs are illustrative; no clinical model is claimed to be externally validated.

**[Browse the source and validation report](https://github.com/kareemelfass/HEOR-Interactive-Labs/tree/main/oncology-survival-masterclass)**

---

## Featured: Partitioned Survival Modelling Lab

**[Open the interactive PSM tutorial](https://kareemelfass.github.io/HEOR-Interactive-Labs/partitioned-survival-lab/)**

A two-part interactive tutorial: (1) PFS and OS, including state occupancy, LY/QALY/cost calculations, structural dislinkage, and logically impossible curve crossing; and (2) PFS, OS, TTP and time on treatment, including treatment-duration costing and limitations of marginal survival curves.

---

## Interactive labs

### 1. Mixture Cure Model Lab

Learn how mixture cure models represent cured and uncured latent populations, how cure probability can be modelled, and how expected mortality contributes to long-term survival extrapolation.

**[Open the Mixture Cure Model Lab repository](https://github.com/kareemelfass/mixture-cure-model-lab)**

Topics covered:
- Theoretical basis of mixture cure modelling
- Differences from other survival extrapolation approaches
- NICE DSU terminology and concepts
- When cure modelling may be appropriate
- Published HEOR and HTA examples
- Logistic modelling of cure probability
- Weibull survival for the uncured population
- Expected mortality for the cured population
- Interactive construction of the mixture survival curve
- HTA guidance and methodological references

---

### 2. Markov Model Basics Lab

Learn the mechanics of a simple three-state cohort Markov model by changing transition probabilities and watching the cohort move through Stable disease, Progressed disease, and Death cycle by cycle.

**[Open the Markov Model Basics Lab](https://kareemelfass.github.io/HEOR-Interactive-Labs/markov-model-basics/)**

Topics covered:
- Health states and absorbing states
- Transition probabilities
- Transition matrices and row-sum checks
- Cycle-by-cycle cohort movement
- Markov traces
- State occupancy over time
- State costs and utility weights
- QALY accumulation
- Worked first-cycle calculations

This introductory lab deliberately excludes discounting, half-cycle correction, tunnel states, time-varying transition probabilities, calibration, probabilistic sensitivity analysis, treatment comparisons, and microsimulation.

---

### 3. Semi-Markov Models in HEOR Lab

Build a semi-Markov cohort model from first principles and see exactly how time since state entry changes transition risks and cohort calculations.

**[Open the Semi-Markov Models in HEOR Lab](https://kareemelfass.github.io/HEOR-Interactive-Labs/semi-markov-model/)**

Topics covered:
- Why memory can matter in state-transition models
- Clock-forward versus clock-reset time
- Weibull sojourn survival and hazards
- Converting survival functions to cycle-specific transition probabilities
- Why aggregate state occupancy can be insufficient
- Tunnel states and state-duration tracking
- Costs, QALYs and treatment comparisons
- Competing transitions and cause-specific hazards
- Evidence sources for transition models
- Treatment effects, hazard ratios and extrapolation
- End-to-end four-cycle semi-Markov calculation

---

### 4. Decision Tree Basics Lab

Learn how to construct and roll back a simple health-economic decision tree, from decision and chance nodes through pathway probabilities, expected costs, QALYs, ICERs, and net monetary benefit.

**[Open the Decision Tree Basics Lab](https://kareemelfass.github.io/HEOR-Interactive-Labs/decision-tree-basics/)**

Topics covered:
- Decision, chance, and terminal nodes
- Branch probabilities and complementary probabilities
- Multiplying probabilities along a pathway
- Expected-value calculations
- Pathway-level weighted costs and QALYs
- Rollback from terminal nodes to the decision node
- Incremental costs and QALYs
- ICER interpretation and dominance
- Net monetary benefit
- Worked learner exercise
- Connection to a published HEOR decision-tree example
- When a simple decision tree becomes inadequate for recurrent or long-term processes

All mathematical notation in this lab is rendered with MathJax, including equations that update dynamically when model inputs change.

---

### 5. PSM vs Multi-State Models in Oncology Lab

Explore the structural difference between a partitioned survival model and an explicit state-transition or multi-state model when treatment delays progression.

**[Open the PSM vs Multi-State Models in Oncology Lab](https://kareemelfass.github.io/HEOR-Interactive-Labs/psm-vs-multistate-oncology/)**

Topics covered:
- PSM state occupancy from PFS and OS
- Better PFS with identical OS
- PF, PD and death calculations
- Life-years versus QALYs when OS is unchanged
- Explicit PF to PD, PF to death, and PD to death transitions
- Direct versus indirect mortality effects
- How delayed progression can generate an indirect OS benefit
- Why PSM and multi-state extrapolations can diverge
- Why immature OS makes structural assumptions more important
- A practical decision process for choosing and stress-testing model structure
- Interactive knowledge checks
- NICE DSU TSD 19 and methodological references

The numerical examples are simulated for teaching and are not estimates from a specific oncology trial.

---

More HEOR labs will be added here as they are developed.

