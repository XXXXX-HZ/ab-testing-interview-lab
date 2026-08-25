"use client";

import { useMemo, useState } from "react";

type Lesson = {
  id: string;
  title: string;
  level: "Foundation" | "Design" | "Statistics" | "Decision";
  short: string;
  concept: string;
  basics: string[];
  interviewQuestions: Array<{ q: string; a: string }>;
  danger: string;
  keywords: string[];
};

type Trap = {
  title: string;
  category: "Setup" | "Behavior" | "Statistics" | "Decision";
  what: string;
  interview: string;
  fix: string;
};

type MicroQuestion = {
  category: "Basics" | "Design" | "Metrics" | "Statistics" | "Readout" | "Pitfalls";
  q: string;
  answer: string;
};

type QuizQuestion = {
  question: string;
  choices: string[];
  answer: number;
  feedback: string;
};

const lessons: Lesson[] = [
  {
    id: "ab-foundation",
    title: "What An A/B Test Proves",
    level: "Foundation",
    short: "Experiment, not dashboard comparison.",
    concept:
      "An A/B test is a randomized controlled experiment. Randomization makes control and treatment comparable, so a metric difference can be interpreted as a causal effect under the test assumptions.",
    basics: [
      "Control is the current experience. Treatment is the changed experience.",
      "Randomization should happen before outcome measurement.",
      "The null hypothesis usually says the treatment has no effect.",
      "A good test answers one decision, not every curiosity at once.",
    ],
    interviewQuestions: [
      {
        q: "What is the difference between A/B testing and before-after analysis?",
        a: "Before-after analysis can be confounded by seasonality, marketing, product mix, or user changes. A/B testing uses concurrent randomized groups, so external time effects should hit both groups similarly.",
      },
      {
        q: "Why do we need randomization?",
        a: "Randomization balances observed and unobserved user differences in expectation, which supports causal interpretation.",
      },
    ],
    danger:
      "Do not say A/B testing proves truth absolutely. It estimates an effect for a defined population, time window, metric, and implementation.",
    keywords: ["control", "treatment", "randomization", "causality"],
  },
  {
    id: "hypothesis",
    title: "Hypothesis And Decision Rule",
    level: "Foundation",
    short: "Know what would make you ship.",
    concept:
      "A strong experiment starts with a product hypothesis, a primary metric, a minimum effect worth acting on, and a decision rule agreed before launch.",
    basics: [
      "Hypothesis: what user behavior should change and why.",
      "Primary metric: the one metric that decides success.",
      "MDE: the smallest effect that is worth detecting.",
      "Decision rule: ship, iterate, or stop based on metric and guardrails.",
    ],
    interviewQuestions: [
      {
        q: "How do you avoid cherry-picking?",
        a: "Pre-define the hypothesis, primary metric, segment plan, runtime, and decision rule before seeing results.",
      },
      {
        q: "What if stakeholders want many success metrics?",
        a: "I would separate one primary decision metric from guardrails and diagnostics. Multiple metrics can inform the story, but they should not all be independent launch criteria.",
      },
    ],
    danger:
      "A vague goal like improve engagement is not enough. Say which action, which users, and what decision will be made.",
    keywords: ["hypothesis", "MDE", "decision rule", "pre-registration"],
  },
  {
    id: "population",
    title: "Population And Eligibility",
    level: "Design",
    short: "Who can enter the experiment?",
    concept:
      "Eligibility defines which users, sessions, markets, devices, or orders can be assigned to the test. This affects sample size, fairness, and interpretation.",
    basics: [
      "Use users who can actually be exposed to the treatment.",
      "Exclude traffic that cannot experience the feature, such as unsupported platforms.",
      "Be careful with logged-out users, bots, employees, and repeat exposures.",
      "Document whether analysis is intent-to-treat or exposure-only.",
    ],
    interviewQuestions: [
      {
        q: "Why not include all site visitors?",
        a: "Including users who cannot see the feature dilutes the effect and can make the readout misleading.",
      },
      {
        q: "What is intent-to-treat?",
        a: "Analyze users by their assigned group, even if they did not fully engage. It preserves randomization and answers the product rollout question.",
      },
    ],
    danger:
      "Do not silently filter after randomization based on post-treatment behavior. That can break comparability.",
    keywords: ["eligibility", "exposure", "intent-to-treat", "bots"],
  },
  {
    id: "randomization-unit",
    title: "Randomization Unit",
    level: "Design",
    short: "User, session, order, device, market, or cluster.",
    concept:
      "The randomization unit is the object assigned to control or treatment. It must match how users experience the feature and how outcomes are measured.",
    basics: [
      "User-level randomization is common for product UI changes.",
      "Session-level randomization can contaminate repeat users.",
      "Cluster or market-level tests help when users influence each other.",
      "Hashing stable IDs helps keep assignment consistent.",
    ],
    interviewQuestions: [
      {
        q: "When would you use cluster randomization?",
        a: "When treatment can spill over between users, such as marketplace pricing, social features, delivery zones, or ads auctions.",
      },
      {
        q: "What can go wrong with session-level randomization?",
        a: "The same user may see both experiences, causing confusion and treatment contamination.",
      },
    ],
    danger:
      "If the metric is user retention, randomizing sessions is usually a red flag because the same user can appear in both groups.",
    keywords: ["unit of randomization", "spillover", "cluster test", "hashing"],
  },
  {
    id: "metrics",
    title: "Metric System",
    level: "Design",
    short: "Primary, guardrail, diagnostic, and counter metrics.",
    concept:
      "Metrics should map to the product goal and decision risk. A primary metric decides, guardrails protect users or the business, and diagnostics explain mechanism.",
    basics: [
      "Primary metric: conversion, revenue per user, retention, task completion, or another decision metric.",
      "Guardrails: latency, crashes, churn, refunds, support tickets, unsubscribe, complaint rate.",
      "Diagnostics: funnel step rates, click depth, time to action, activation path.",
      "Use denominator carefully: user-based, session-based, order-based, or impression-based.",
    ],
    interviewQuestions: [
      {
        q: "Why not use click-through rate as the only metric?",
        a: "CTR may rise even if downstream quality falls. I would pair it with conversion, revenue, retention, or user-satisfaction guardrails.",
      },
      {
        q: "How do you choose a north-star metric for a test?",
        a: "I tie it to the expected behavior change and the business decision, then check whether it is sensitive enough and hard to game.",
      },
    ],
    danger:
      "A metric can move for the wrong reason. Example: more notifications may improve opens but hurt retention.",
    keywords: ["primary metric", "guardrail", "diagnostic", "denominator"],
  },
  {
    id: "power",
    title: "Power, MDE, And Sample Size",
    level: "Statistics",
    short: "Can the test detect the change you care about?",
    concept:
      "Power is the chance of detecting a real effect of a chosen size. MDE, baseline rate, variance, alpha, and desired power determine sample size.",
    basics: [
      "Smaller MDE means much larger sample size.",
      "Low baseline rates often need more traffic.",
      "High variance metrics, like revenue, need more sample or variance reduction.",
      "Underpowered tests often end with wide confidence intervals and weak decisions.",
    ],
    interviewQuestions: [
      {
        q: "What is MDE?",
        a: "Minimum detectable effect. It is the smallest effect size the team cares to reliably detect, usually based on business value and opportunity cost.",
      },
      {
        q: "What if we do not have enough traffic?",
        a: "Use a larger MDE, run longer, target a higher-signal population, use a more sensitive metric, apply variance reduction, or treat the result as directional only.",
      },
    ],
    danger:
      "Do not choose sample size after seeing the results. That is another form of peeking.",
    keywords: ["power", "MDE", "alpha", "variance"],
  },
  {
    id: "p-values-ci",
    title: "P-Values And Confidence Intervals",
    level: "Statistics",
    short: "Answer uncertainty without sounding robotic.",
    concept:
      "A p-value measures how surprising the observed result is under the null. A confidence interval gives a range of plausible effect sizes.",
    basics: [
      "p < 0.05 does not mean a 95 percent chance the treatment works.",
      "Confidence intervals help judge practical upside and downside.",
      "Wide intervals usually mean not enough data or high variance.",
      "Report effect size with uncertainty, not just significance.",
    ],
    interviewQuestions: [
      {
        q: "The lift is positive but p = 0.08. What do you say?",
        a: "It is directional but not statistically significant at the 5 percent level. I would look at the confidence interval, power, guardrails, and whether more data is justified.",
      },
      {
        q: "Why can a tiny effect be statistically significant?",
        a: "With very large samples, standard errors shrink. The effect can be real but not practically meaningful.",
      },
    ],
    danger:
      "Never reduce a readout to p-value only. Interviews reward business reasoning plus statistical caution.",
    keywords: ["p-value", "confidence interval", "effect size", "standard error"],
  },
  {
    id: "runtime-effects",
    title: "Runtime, Seasonality, And Novelty",
    level: "Design",
    short: "Early behavior can lie.",
    concept:
      "Tests need enough time to cover normal behavior cycles. Novelty effect happens when users react temporarily to something new, making early results different from long-run results.",
    basics: [
      "Run through at least one full weekly cycle when behavior differs by weekday.",
      "Watch for novelty effect: excitement or curiosity creates a short-term lift.",
      "Watch for learning effect: users need time to understand the new experience.",
      "Watch for primacy effect: users prefer the old design because it is familiar.",
    ],
    interviewQuestions: [
      {
        q: "What is novelty effect?",
        a: "A temporary change in behavior caused by the newness of the treatment, not by durable product value. I would monitor the effect over time before shipping widely.",
      },
      {
        q: "How do you detect novelty effect?",
        a: "Plot treatment effect by day or cohort, compare early vs later users, and check whether the lift decays after initial exposure.",
      },
    ],
    danger:
      "A big day-one lift can be a curiosity spike. Mention time-series readout when asked about launch confidence.",
    keywords: ["novelty effect", "learning effect", "seasonality", "cohort"],
  },
  {
    id: "validity-checks",
    title: "Validity Checks",
    level: "Decision",
    short: "Trust the setup before the result.",
    concept:
      "Before interpreting impact, check whether assignment, logging, exposure, metrics, and traffic allocation behaved as expected.",
    basics: [
      "Sample ratio mismatch means observed allocation differs from planned allocation.",
      "Run A/A tests to validate assignment and metric pipelines.",
      "Check missing events, duplicated events, timezone logic, and delayed conversions.",
      "Compare pre-treatment covariates to look for randomization issues.",
    ],
    interviewQuestions: [
      {
        q: "What would make you distrust a significant result?",
        a: "SRM, broken logging, metric definition changes, bot traffic, exposure leakage, severe guardrail harm, or unexplained pre-treatment imbalance.",
      },
      {
        q: "What is an A/A test?",
        a: "A test where both groups receive the same experience. It validates randomization, metrics, and false-positive behavior.",
      },
    ],
    danger:
      "If SRM is present, do not hand-wave it. Treat it as a possible instrumentation or assignment failure.",
    keywords: ["SRM", "A/A test", "logging", "pre-treatment balance"],
  },
  {
    id: "multiple-testing",
    title: "Peeking And Multiple Testing",
    level: "Statistics",
    short: "Repeated looks create false wins.",
    concept:
      "Every extra unplanned metric, subgroup, or interim look increases the chance of finding a false positive unless the analysis plan accounts for it.",
    basics: [
      "Peeking means checking significance repeatedly and stopping when it looks good.",
      "Multiple comparisons happen when many metrics or segments are tested.",
      "Use pre-planned analysis, correction, holdout, or sequential testing methods.",
      "Treat exploratory segments as hypotheses for future tests.",
    ],
    interviewQuestions: [
      {
        q: "Why is peeking bad?",
        a: "Because repeated testing inflates the false-positive rate. A test can look significant at one point by chance.",
      },
      {
        q: "How do you handle many segments?",
        a: "Pre-specify key segments, adjust interpretation for multiple testing, and use exploratory segments to generate follow-up hypotheses.",
      },
    ],
    danger:
      "Do not say you will check the dashboard every day and stop once p < 0.05 unless you mention sequential methods.",
    keywords: ["peeking", "multiple testing", "false positive", "sequential test"],
  },
  {
    id: "interference",
    title: "Interference And Network Effects",
    level: "Design",
    short: "One user's treatment can affect another user.",
    concept:
      "The stable unit treatment value assumption can fail when users interact, share inventory, compete in auctions, or affect marketplace supply and demand.",
    basics: [
      "Social feeds, referrals, ads auctions, and marketplaces often have spillovers.",
      "A treated seller can affect control buyers.",
      "A cheaper treatment can shift inventory away from control users.",
      "Cluster, geo, switchback, or marketplace-level designs may be safer.",
    ],
    interviewQuestions: [
      {
        q: "When is a standard user-level A/B test risky?",
        a: "When treatment changes the environment for other users, such as pricing, ranking, inventory, social visibility, or marketplace matching.",
      },
      {
        q: "What is a switchback test?",
        a: "A design that alternates treatment and control across time windows for the same unit, often used in operations or marketplaces where simultaneous randomization is hard.",
      },
    ],
    danger:
      "For marketplace questions, interviewers often expect you to mention interference, not just sample size.",
    keywords: ["interference", "SUTVA", "network effects", "switchback"],
  },
  {
    id: "advanced-methods",
    title: "Advanced Experiment Tools",
    level: "Decision",
    short: "Know the names and when to use them.",
    concept:
      "You do not need to over-engineer every test, but interviewers like hearing that you know the toolkit and when each tool is appropriate.",
    basics: [
      "Holdout: keep a small group unexposed to measure long-term incremental impact.",
      "Ramp-up: gradually increase treatment traffic while monitoring guardrails.",
      "CUPED: use pre-experiment behavior to reduce variance and improve sensitivity.",
      "Bayesian testing: expresses uncertainty with posterior probabilities, but still needs careful priors and decisions.",
    ],
    interviewQuestions: [
      {
        q: "When would you use a holdout?",
        a: "For long-term impact, marketing incrementality, ranking systems, or cases where repeated launches make it hard to know the baseline.",
      },
      {
        q: "What is CUPED in one sentence?",
        a: "A variance reduction method that adjusts outcomes using pre-experiment covariates, often improving power without increasing traffic.",
      },
    ],
    danger:
      "Name-dropping advanced methods is not enough. Tie each method to a specific risk or constraint.",
    keywords: ["holdout", "ramp-up", "CUPED", "Bayesian"],
  },
];

const traps: Trap[] = [
  {
    title: "Novelty effect",
    category: "Behavior",
    what: "Users react because the treatment is new, so early lift may fade.",
    interview: "Mention it when a UI change has a large early movement or when the feature is highly visible.",
    fix: "Read effect by day, compare first exposure cohorts, run longer, and avoid shipping from day-one excitement alone.",
  },
  {
    title: "Learning effect",
    category: "Behavior",
    what: "The treatment may look worse early because users need time to learn it.",
    interview: "Useful for redesigns, navigation changes, creator tools, dashboards, or workflow products.",
    fix: "Analyze new vs returning users, first vs repeated exposure, and allow enough runtime.",
  },
  {
    title: "Primacy effect",
    category: "Behavior",
    what: "Users prefer the old version because it is familiar, not necessarily better.",
    interview: "Good counterpoint to novelty effect when redesigns initially underperform.",
    fix: "Track whether the gap narrows over time and consider training or gradual rollout.",
  },
  {
    title: "Sample ratio mismatch",
    category: "Setup",
    what: "Observed traffic split differs from the planned split, such as 52/48 in a 50/50 test beyond random noise.",
    interview: "Say you would investigate assignment, bucketing, eligibility, bot filters, and logging before trusting results.",
    fix: "Run SRM checks, inspect assignment logs, and fix pipeline issues before decision-making.",
  },
  {
    title: "Peeking",
    category: "Statistics",
    what: "Stopping as soon as p < 0.05 inflates false positives.",
    interview: "Use this when asked whether you can stop a test early.",
    fix: "Predefine runtime, use sequential testing rules, or treat interim reads as monitoring only.",
  },
  {
    title: "Multiple comparisons",
    category: "Statistics",
    what: "Looking at many metrics or segments increases the chance that one looks significant by chance.",
    interview: "Mention it when someone asks for many subgroup conclusions.",
    fix: "Pre-specify priority segments, adjust interpretation, and label exploratory findings clearly.",
  },
  {
    title: "Instrumentation drift",
    category: "Setup",
    what: "Event logging or metric definitions change during the experiment.",
    interview: "A statistically clean-looking result can still be invalid if tracking changed.",
    fix: "Freeze metric definitions, monitor event volume, and compare raw logs by variant.",
  },
  {
    title: "Delayed conversion",
    category: "Decision",
    what: "Users convert after a lag, so early reads undercount outcomes.",
    interview: "Common in subscriptions, purchases, enterprise funnels, and retention.",
    fix: "Use a conversion window, wait for mature cohorts, or model lag consistently.",
  },
  {
    title: "Survivorship bias",
    category: "Statistics",
    what: "Analyzing only users who stayed active after treatment can bias the result.",
    interview: "Mention when a proposed analysis filters on post-treatment behavior.",
    fix: "Analyze by assignment or exposure plan, and be careful with post-treatment filters.",
  },
  {
    title: "Interference",
    category: "Setup",
    what: "Treatment assigned to one user changes outcomes for another user.",
    interview: "Very important for marketplace, social, referral, ranking, and auction problems.",
    fix: "Use cluster, geo, switchback, or marketplace-level designs where appropriate.",
  },
  {
    title: "Regression to the mean",
    category: "Statistics",
    what: "Extremely high or low users naturally move closer to average later.",
    interview: "Use when an experiment targets users because of recent unusual behavior.",
    fix: "Randomize before selection effects dominate, use pre-period controls, and compare balanced groups.",
  },
  {
    title: "Simpson's paradox",
    category: "Statistics",
    what: "Overall effect and segment effects can point in different directions due to mix shifts.",
    interview: "Good to mention when traffic composition changes across variants.",
    fix: "Inspect meaningful segments and traffic mix, then decide whether the aggregate is representative.",
  },
  {
    title: "Guardrail harm",
    category: "Decision",
    what: "The primary metric improves while a safety or quality metric gets worse.",
    interview: "Strong answer: a win is not a launch if it damages users or long-term business.",
    fix: "Define guardrail thresholds upfront and require product judgment before launch.",
  },
  {
    title: "Novel metric gaming",
    category: "Decision",
    what: "A metric moves because the product encouraged shallow behavior rather than real value.",
    interview: "Example: more clicks, worse purchase quality.",
    fix: "Pair leading indicators with downstream quality and retention metrics.",
  },
  {
    title: "External shock",
    category: "Setup",
    what: "Marketing campaigns, outages, holidays, or press events affect test traffic.",
    interview: "Say concurrent randomized control helps, but shocks can still change composition or behavior.",
    fix: "Check exposure dates, traffic sources, and segment stability; rerun if the window was abnormal.",
  },
  {
    title: "Unit mismatch",
    category: "Setup",
    what: "Randomization unit and analysis unit do not align.",
    interview: "Example: randomize by user but analyze orders without accounting for repeated orders.",
    fix: "Use user-level aggregation or statistical methods that account for clustering.",
  },
  {
    title: "CUPED misuse",
    category: "Statistics",
    what: "CUPED can reduce variance, but only when the pre-period covariate is measured before treatment and is correlated with the outcome.",
    interview: "Mention it when traffic is limited or revenue variance is high, but avoid treating it as magic extra sample size.",
    fix: "Use pre-treatment covariates, validate assumptions, and report adjusted effect with the same decision discipline.",
  },
];

const microQuestions: MicroQuestion[] = [
  {
    category: "Basics",
    q: "What is the null hypothesis in an A/B test?",
    answer: "Usually that the treatment has no effect on the primary metric compared with control.",
  },
  {
    category: "Basics",
    q: "What is treatment effect?",
    answer: "The difference in outcome between treatment and control, often absolute lift or relative lift.",
  },
  {
    category: "Basics",
    q: "What is an A/A test?",
    answer: "A test where both groups receive the same experience, used to validate randomization, logging, and false-positive behavior.",
  },
  {
    category: "Basics",
    q: "What is intent-to-treat analysis?",
    answer: "Analyze users according to assigned variant, preserving randomization even if some users do not fully engage.",
  },
  {
    category: "Design",
    q: "How long should an experiment run?",
    answer: "Long enough to hit sample size, cover normal weekly cycles, and allow conversion windows to mature.",
  },
  {
    category: "Design",
    q: "When would you not run an A/B test?",
    answer: "When traffic is too low, risk is unacceptable, randomization is impossible, or the effect is obvious and urgent.",
  },
  {
    category: "Design",
    q: "What is ramp-up?",
    answer: "Gradually increasing treatment traffic while monitoring guardrails before full rollout.",
  },
  {
    category: "Design",
    q: "What is a holdout group?",
    answer: "A group intentionally kept from a change to estimate longer-term or incremental impact.",
  },
  {
    category: "Design",
    q: "What is a switchback test?",
    answer: "A design that alternates treatment by time window, often used when marketplace or operations interference makes user-level tests hard.",
  },
  {
    category: "Metrics",
    q: "Primary metric vs guardrail metric?",
    answer: "The primary metric decides success. Guardrails ensure the win does not harm reliability, quality, users, or long-term business.",
  },
  {
    category: "Metrics",
    q: "What is a diagnostic metric?",
    answer: "A metric used to explain why the primary metric moved, such as funnel step conversion or time to action.",
  },
  {
    category: "Metrics",
    q: "Why is denominator choice important?",
    answer: "User, session, impression, and order denominators answer different questions and can lead to different conclusions.",
  },
  {
    category: "Metrics",
    q: "How do you test a search ranking change?",
    answer: "Use relevance or engagement primary metrics plus guardrails like zero-result rate, latency, long-click, purchases, and user retention.",
  },
  {
    category: "Metrics",
    q: "How do you test a notification change?",
    answer: "Track open or activation as primary only if aligned to value, with unsubscribe, mute, spam, churn, and retention guardrails.",
  },
  {
    category: "Statistics",
    q: "What is statistical power?",
    answer: "The probability of detecting a real effect of a specified size, often set to 80 percent.",
  },
  {
    category: "Statistics",
    q: "What is alpha?",
    answer: "The tolerated false-positive rate, commonly 5 percent.",
  },
  {
    category: "Statistics",
    q: "What is beta?",
    answer: "The false-negative rate. Power equals 1 minus beta.",
  },
  {
    category: "Statistics",
    q: "What is MDE?",
    answer: "The minimum detectable effect, or the smallest effect worth reliably detecting.",
  },
  {
    category: "Statistics",
    q: "What does p = 0.03 mean?",
    answer: "If there were truly no effect, data this extreme or more extreme would occur about 3 percent of the time under the test assumptions.",
  },
  {
    category: "Statistics",
    q: "What does a 95 percent confidence interval mean in practice?",
    answer: "It gives a plausible range of effect sizes under repeated-sampling logic and helps judge uncertainty and business risk.",
  },
  {
    category: "Statistics",
    q: "What is CUPED?",
    answer: "A variance reduction method that uses pre-experiment covariates to make the experiment more sensitive.",
  },
  {
    category: "Readout",
    q: "p < 0.05 but guardrail is worse. Ship?",
    answer: "Not automatically. Quantify guardrail harm, compare with benefit, and use the pre-defined decision rule.",
  },
  {
    category: "Readout",
    q: "Positive lift, wide confidence interval. What now?",
    answer: "The estimate is uncertain. Check power, run longer if valuable, or treat it as directional.",
  },
  {
    category: "Readout",
    q: "Overall result wins but new users lose. What do you do?",
    answer: "Check if the segment was pre-planned, powered, and product-relevant; then consider targeted rollout or follow-up testing.",
  },
  {
    category: "Readout",
    q: "Statistical significance vs practical significance?",
    answer: "Statistical significance addresses uncertainty. Practical significance asks whether the effect is large enough to justify cost and risk.",
  },
  {
    category: "Pitfalls",
    q: "What is novelty effect?",
    answer: "A temporary behavior change caused by newness, not durable product value.",
  },
  {
    category: "Pitfalls",
    q: "How do you handle novelty effect?",
    answer: "Monitor effect over time, compare early and later cohorts, and avoid making decisions from only the first few days.",
  },
  {
    category: "Pitfalls",
    q: "What is sample ratio mismatch?",
    answer: "The actual split across variants differs from the intended split beyond what random chance explains.",
  },
  {
    category: "Pitfalls",
    q: "What is peeking?",
    answer: "Repeatedly checking results and stopping when significance appears, which inflates false positives.",
  },
  {
    category: "Pitfalls",
    q: "What is interference?",
    answer: "One user's treatment affects another user's outcome, breaking the clean independence assumption.",
  },
  {
    category: "Pitfalls",
    q: "What is Simpson's paradox?",
    answer: "Aggregate and segment-level effects point in different directions because group composition differs.",
  },
  {
    category: "Pitfalls",
    q: "What is regression to the mean?",
    answer: "Extreme users or periods tend to move closer to average later, which can be mistaken for treatment effect.",
  },
];

const quizQuestions: QuizQuestion[] = [
  {
    question:
      "A homepage redesign is +8 percent on day one, +2 percent by day seven, and flat by day fourteen. What should you mention?",
    choices: [
      "Novelty effect may have created a temporary lift.",
      "The test is definitely invalid.",
      "The p-value is the only thing that matters.",
    ],
    answer: 0,
    feedback:
      "Correct. A decaying effect pattern is a classic reason to discuss novelty effect and cohort-by-time analysis.",
  },
  {
    question:
      "A 50/50 test receives 57 percent treatment traffic. What is the first concern?",
    choices: [
      "The treatment must be popular.",
      "Sample ratio mismatch may indicate assignment or logging problems.",
      "The test has extra power.",
    ],
    answer: 1,
    feedback:
      "Correct. SRM is a validity issue. Investigate before interpreting impact.",
  },
  {
    question:
      "A result is statistically significant but the confidence interval is +0.01 to +0.03 percentage points. What should you say?",
    choices: [
      "Ship because significance is enough.",
      "Discuss whether the practical effect justifies cost and risk.",
      "Ignore the confidence interval.",
    ],
    answer: 1,
    feedback:
      "Correct. Large samples can make tiny effects significant. Interviews expect business judgment.",
  },
  {
    question:
      "A social sharing feature lets treated users invite control users. Which issue matters most?",
    choices: [
      "Interference or spillover.",
      "Only alpha level.",
      "The color of the button.",
    ],
    answer: 0,
    feedback:
      "Correct. Treatment can affect control users, so user-level randomization may not estimate the desired effect cleanly.",
  },
  {
    question:
      "A stakeholder wants to check 30 segments and launch for the one that wins. What is the best response?",
    choices: [
      "That is fine if one segment has p < 0.05.",
      "This creates multiple-testing risk; pre-specify key segments or treat findings as exploratory.",
      "Segments are never useful.",
    ],
    answer: 1,
    feedback:
      "Correct. Segments can be useful, but unplanned hunting increases false positives.",
  },
  {
    question:
      "A purchase metric takes up to seven days to mature. The test has run two days. What should you say?",
    choices: [
      "Use the two-day result and launch.",
      "Wait for the conversion window or use mature cohorts.",
      "Switch the primary metric after launch.",
    ],
    answer: 1,
    feedback:
      "Correct. Delayed outcomes need mature observation windows before a reliable decision.",
  },
];

const checklistItems = [
  "Hypothesis is written before launch",
  "Eligibility and exposure are clear",
  "Randomization unit matches the product",
  "Primary metric is unique",
  "Guardrails have stop thresholds",
  "Diagnostics explain the mechanism",
  "Sample size is estimated",
  "Runtime covers weekly cycles",
  "Conversion window can mature",
  "No unplanned early stopping",
  "Segment plan is pre-specified",
  "SRM check is clean",
  "Logging and deduping are stable",
  "No major external shock",
  "Interference risk is considered",
  "Novelty or learning effect is monitored",
  "Practical significance is assessed",
  "Decision and rollout plan are documented",
];

const lessonLevels = ["All", "Foundation", "Design", "Statistics", "Decision"] as const;
const trapCategories = ["All", "Setup", "Behavior", "Statistics", "Decision"] as const;
const questionCategories = [
  "Basics",
  "Design",
  "Metrics",
  "Statistics",
  "Readout",
  "Pitfalls",
] as const;

function formatPercent(value: number, digits = 2) {
  return `${(value * 100).toFixed(digits)}%`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function erf(value: number) {
  const sign = value < 0 ? -1 : 1;
  const x = Math.abs(value);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * x);
  const y =
    1 -
    (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) *
      t *
      Math.exp(-x * x));
  return sign * y;
}

function normalCdf(value: number) {
  return 0.5 * (1 + erf(value / Math.SQRT2));
}

function clampRate(value: number) {
  return Math.min(Math.max(value, 0.0001), 0.9999);
}

export default function ABTestingCoach() {
  const [selectedLesson, setSelectedLesson] = useState(0);
  const [lessonLevel, setLessonLevel] =
    useState<(typeof lessonLevels)[number]>("All");
  const [completed, setCompleted] = useState<string[]>([
    "ab-foundation",
    "hypothesis",
  ]);
  const [baseline, setBaseline] = useState(8);
  const [mde, setMde] = useState(6);
  const [visitors, setVisitors] = useState(24000);
  const [observedLift, setObservedLift] = useState(5);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [trapCategory, setTrapCategory] =
    useState<(typeof trapCategories)[number]>("All");
  const [questionCategory, setQuestionCategory] =
    useState<(typeof questionCategories)[number]>("Pitfalls");
  const [checkedItems, setCheckedItems] = useState<string[]>([
    checklistItems[0],
    checklistItems[3],
    checklistItems[10],
  ]);

  const filteredLessons = lessons.filter(
    (item) => lessonLevel === "All" || item.level === lessonLevel,
  );
  const selected =
    filteredLessons.find((item) => item.id === lessons[selectedLesson]?.id) ??
    filteredLessons[0] ??
    lessons[0];
  const progress = Math.round((completed.length / lessons.length) * 100);
  const quiz = quizQuestions[quizIndex];
  const filteredTraps = traps.filter(
    (item) => trapCategory === "All" || item.category === trapCategory,
  );
  const filteredQuestions = microQuestions.filter(
    (item) => item.category === questionCategory,
  );

  const stats = useMemo(() => {
    const controlRate = clampRate(baseline / 100);
    const treatmentRate = clampRate(controlRate * (1 + observedLift / 100));
    const controlConversions = Math.round(visitors * controlRate);
    const treatmentConversions = Math.round(visitors * treatmentRate);
    const observedControlRate = controlConversions / visitors;
    const observedTreatmentRate = treatmentConversions / visitors;
    const diff = observedTreatmentRate - observedControlRate;
    const pooled =
      (controlConversions + treatmentConversions) / (visitors * 2);
    const pooledSe = Math.sqrt(
      pooled * (1 - pooled) * (1 / visitors + 1 / visitors),
    );
    const z = pooledSe === 0 ? 0 : diff / pooledSe;
    const pValue = Math.max(0, Math.min(1, 2 * (1 - normalCdf(Math.abs(z)))));
    const unpooledSe = Math.sqrt(
      (observedControlRate * (1 - observedControlRate)) / visitors +
        (observedTreatmentRate * (1 - observedTreatmentRate)) / visitors,
    );
    const ciLow = diff - 1.96 * unpooledSe;
    const ciHigh = diff + 1.96 * unpooledSe;
    const delta = controlRate * (mde / 100);
    const needed = Math.ceil(
      (15.68 * controlRate * (1 - controlRate)) / (delta * delta),
    );
    const powerStatus =
      visitors >= needed
        ? "Traffic meets the planning target"
        : "Traffic is below the planning target";
    const decision =
      pValue < 0.05 && ciLow > 0
        ? "Ship candidate"
        : pValue < 0.05 && ciHigh < 0
          ? "Do not ship"
          : visitors < needed
            ? "Keep running"
            : "No clear winner";
    return {
      controlConversions,
      treatmentConversions,
      controlRate: observedControlRate,
      treatmentRate: observedTreatmentRate,
      diff,
      lift: observedControlRate ? diff / observedControlRate : 0,
      pValue,
      z,
      ciLow,
      ciHigh,
      needed,
      powerStatus,
      decision,
    };
  }, [baseline, mde, observedLift, visitors]);

  const toggleComplete = (id: string) => {
    setCompleted((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const toggleChecklist = (item: string) => {
    setCheckedItems((current) =>
      current.includes(item)
        ? current.filter((entry) => entry !== item)
        : [...current, item],
    );
  };

  const chooseLessonLevel = (level: (typeof lessonLevels)[number]) => {
    setLessonLevel(level);
    const firstMatch = lessons.findIndex(
      (item) => level === "All" || item.level === level,
    );
    if (firstMatch >= 0) {
      setSelectedLesson(firstMatch);
    }
  };

  const nextQuiz = () => {
    setQuizChoice(null);
    setQuizIndex((current) => (current + 1) % quizQuestions.length);
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <section className="hero-band">
        <div className="hero-copy">
          <p className="eyebrow">Data analyst interview prep</p>
          <h1>AB Testing Interview Lab</h1>
          <p className="hero-text">
            A structured English study tool for AB testing foundations,
            statistical intuition, product judgment, and the small interview
            traps that make candidates sound senior.
          </p>
          <div className="hero-stats" aria-label="Study coverage">
            <div>
              <strong>{lessons.length}</strong>
              <span>core modules</span>
            </div>
            <div>
              <strong>{traps.length}</strong>
              <span>trap cards</span>
            </div>
            <div>
              <strong>{microQuestions.length}</strong>
              <span>mini questions</span>
            </div>
          </div>
        </div>
        <div className="hero-visual" aria-label="Experiment overview">
          <div className="curve-panel">
            <div className="curve curve-control" />
            <div className="curve curve-treatment" />
            <div className="axis-line" />
            <div className="curve-label label-a">Control</div>
            <div className="curve-label label-b">Treatment</div>
          </div>
          <div className="result-tile">
            <span>Current decision</span>
            <strong>{stats.decision}</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-grid expanded" aria-label="AB testing learning lab">
        <aside className="learning-rail" aria-label="Learning modules">
          <div className="progress-block">
            <div
              className="progress-ring"
              style={{
                background: `conic-gradient(#168a78 ${progress}%, #d8e1df ${progress}% 100%)`,
              }}
              aria-label={`${progress} percent complete`}
            >
              <span>{progress}%</span>
            </div>
            <div>
              <p className="panel-kicker">Study path</p>
              <h2>Build the full mental model</h2>
            </div>
          </div>

          <div className="filter-row" aria-label="Lesson level filters">
            {lessonLevels.map((level) => (
              <button
                className={lessonLevel === level ? "filter-chip active" : "filter-chip"}
                key={level}
                onClick={() => chooseLessonLevel(level)}
                type="button"
              >
                {level}
              </button>
            ))}
          </div>

          <div className="lesson-list">
            {filteredLessons.map((item) => {
              const index = lessons.findIndex((lesson) => lesson.id === item.id);
              return (
                <button
                  className={`lesson-button ${
                    selected.id === item.id ? "active" : ""
                  }`}
                  key={item.id}
                  onClick={() => setSelectedLesson(index)}
                  type="button"
                >
                  <span className="lesson-index">{index + 1}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.short}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="lesson-panel" aria-labelledby="lesson-title">
          <div className="section-header">
            <div>
              <p className="panel-kicker">{selected.level} module</p>
              <h2 id="lesson-title">{selected.title}</h2>
            </div>
            <button
              className="subtle-button"
              onClick={() => toggleComplete(selected.id)}
              type="button"
            >
              {completed.includes(selected.id) ? "Marked" : "Mark mastered"}
            </button>
          </div>
          <p className="concept-copy">{selected.concept}</p>
          <div className="tag-row">
            {selected.keywords.map((keyword) => (
              <span key={keyword}>{keyword}</span>
            ))}
          </div>
          <div className="depth-grid">
            <div>
              <h3>Must know</h3>
              <ul className="clean-list">
                {selected.basics.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Interview mini prompts</h3>
              <div className="qa-list">
                {selected.interviewQuestions.map((item) => (
                  <article key={item.q}>
                    <strong>{item.q}</strong>
                    <p>{item.a}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <div className="answer-box compact">
            <strong>Watch out</strong>
            <p>{selected.danger}</p>
          </div>
        </section>

        <section className="calculator-panel" aria-labelledby="calc-title">
          <div className="section-header">
            <div>
              <p className="panel-kicker">Interactive calculator</p>
              <h2 id="calc-title">Experiment readout</h2>
            </div>
            <span
              className={`decision-pill ${stats.decision
                .replaceAll(" ", "-")
                .toLowerCase()}`}
            >
              {stats.decision}
            </span>
          </div>

          <div className="slider-grid">
            <label>
              <span>Baseline conversion</span>
              <strong>{baseline.toFixed(1)}%</strong>
              <input
                max="30"
                min="1"
                onChange={(event) => setBaseline(Number(event.target.value))}
                step="0.5"
                type="range"
                value={baseline}
              />
            </label>
            <label>
              <span>Minimum detectable effect</span>
              <strong>{mde.toFixed(1)}%</strong>
              <input
                max="25"
                min="1"
                onChange={(event) => setMde(Number(event.target.value))}
                step="0.5"
                type="range"
                value={mde}
              />
            </label>
            <label>
              <span>Visitors per variant</span>
              <strong>{formatNumber(visitors)}</strong>
              <input
                max="120000"
                min="2000"
                onChange={(event) => setVisitors(Number(event.target.value))}
                step="1000"
                type="range"
                value={visitors}
              />
            </label>
            <label>
              <span>Observed treatment lift</span>
              <strong>{observedLift.toFixed(1)}%</strong>
              <input
                max="20"
                min="-10"
                onChange={(event) => setObservedLift(Number(event.target.value))}
                step="0.5"
                type="range"
                value={observedLift}
              />
            </label>
          </div>

          <div className="metric-grid">
            <div>
              <span>Control</span>
              <strong>{formatPercent(stats.controlRate)}</strong>
              <small>{formatNumber(stats.controlConversions)} conversions</small>
            </div>
            <div>
              <span>Treatment</span>
              <strong>{formatPercent(stats.treatmentRate)}</strong>
              <small>{formatNumber(stats.treatmentConversions)} conversions</small>
            </div>
            <div>
              <span>Lift</span>
              <strong>{formatPercent(stats.lift)}</strong>
              <small>Observed relative change</small>
            </div>
            <div>
              <span>p-value</span>
              <strong>{stats.pValue.toFixed(3)}</strong>
              <small>z = {stats.z.toFixed(2)}</small>
            </div>
          </div>

          <div className="readout-band">
            <div>
              <span>95% confidence interval</span>
              <strong>
                {formatPercent(stats.ciLow)} to {formatPercent(stats.ciHigh)}
              </strong>
            </div>
            <div>
              <span>Needed per variant</span>
              <strong>{formatNumber(stats.needed)}</strong>
            </div>
            <p>
              {stats.powerStatus}. In interviews, explain conclusion,
              uncertainty, business value, guardrails, and next action.
            </p>
          </div>
        </section>

        <section className="trap-panel" aria-labelledby="trap-title">
          <div className="section-header">
            <div>
              <p className="panel-kicker">Trap dictionary</p>
              <h2 id="trap-title">Small concepts interviewers love</h2>
            </div>
            <span className="question-count">{filteredTraps.length} cards</span>
          </div>
          <div className="filter-row">
            {trapCategories.map((category) => (
              <button
                className={
                  trapCategory === category ? "filter-chip active" : "filter-chip"
                }
                key={category}
                onClick={() => setTrapCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
          <div className="trap-grid">
            {filteredTraps.map((trap) => (
              <article className="trap-card" key={trap.title}>
                <span>{trap.category}</span>
                <h3>{trap.title}</h3>
                <p>{trap.what}</p>
                <strong>Interview angle</strong>
                <p>{trap.interview}</p>
                <strong>What to do</strong>
                <p>{trap.fix}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="question-bank-panel" aria-labelledby="question-bank-title">
          <div className="section-header">
            <div>
              <p className="panel-kicker">Mini question bank</p>
              <h2 id="question-bank-title">Short answers to rehearse</h2>
            </div>
            <span className="question-count">{filteredQuestions.length}</span>
          </div>
          <div className="filter-row">
            {questionCategories.map((category) => (
              <button
                className={
                  questionCategory === category
                    ? "filter-chip active"
                    : "filter-chip"
                }
                key={category}
                onClick={() => setQuestionCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
          <div className="micro-list">
            {filteredQuestions.map((item) => (
              <article key={item.q}>
                <strong>{item.q}</strong>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="practice-panel" aria-labelledby="practice-title">
          <div className="section-header">
            <div>
              <p className="panel-kicker">Interview drill</p>
              <h2 id="practice-title">Choose the strongest answer</h2>
            </div>
            <span className="question-count">
              {quizIndex + 1}/{quizQuestions.length}
            </span>
          </div>
          <p className="quiz-question">{quiz.question}</p>
          <div className="choice-list">
            {quiz.choices.map((choice, index) => (
              <button
                className={`choice-button ${
                  quizChoice === index ? "selected" : ""
                } ${
                  quizChoice !== null && index === quiz.answer ? "correct" : ""
                }`}
                key={choice}
                onClick={() => setQuizChoice(index)}
                type="button"
              >
                {choice}
              </button>
            ))}
          </div>
          <div className="feedback-box">
            {quizChoice === null ? (
              <p>Select an answer to see the interview logic.</p>
            ) : (
              <p>
                <strong>
                  {quizChoice === quiz.answer ? "Good answer. " : "Not quite. "}
                </strong>
                {quiz.feedback}
              </p>
            )}
          </div>
          <button className="primary-button" onClick={nextQuiz} type="button">
            Next question
          </button>
        </section>

        <section className="checklist-panel" aria-labelledby="checklist-title">
          <div className="section-header">
            <div>
              <p className="panel-kicker">Decision checklist</p>
              <h2 id="checklist-title">Before you trust the result</h2>
            </div>
            <span className="question-count">
              {checkedItems.length}/{checklistItems.length}
            </span>
          </div>
          <div className="checklist">
            {checklistItems.map((item) => (
              <label key={item}>
                <input
                  checked={checkedItems.includes(item)}
                  onChange={() => toggleChecklist(item)}
                  type="checkbox"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
          <div className="answer-box compact">
            <strong>Interview closing line</strong>
            <p>
              "I would ship only if the primary metric improves meaningfully,
              guardrails are healthy, validity checks pass, and the expected
              impact justifies rollout risk."
            </p>
          </div>
        </section>

        <section className="script-panel" aria-labelledby="script-title">
          <p className="panel-kicker">Answer template</p>
          <h2 id="script-title">Six sentences that work for most AB questions</h2>
          <ol className="script-list">
            <li>Clarify the product goal and user population.</li>
            <li>State the hypothesis and treatment versus control.</li>
            <li>Choose the randomization unit and exposure definition.</li>
            <li>Name the primary metric, guardrails, and diagnostics.</li>
            <li>Discuss power, runtime, and validity checks.</li>
            <li>Make a decision using effect size, confidence interval, guardrails, and business cost.</li>
          </ol>
        </section>
      </section>
    </main>
  );
}
