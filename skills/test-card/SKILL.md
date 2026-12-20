---
name: test-card
description: "Decide whether an experiment can answer a real business question. Use when you need a test plan with a feasibility calculation and decision rules."
---

# Plan a conversion test

Use this when you need a test plan with a feasibility calculation and decision rules. Ask for baseline, traffic, meaningful lift and decision deadline. Accept rough notes and ask only for missing facts that would change the answer.

## Method

1. Define exposure, randomisation unit, success window and one primary metric. Convert relative lift into absolute percentage points and check that rates are possible.
2. For two equal independent arms and a binary outcome, approximate visitors per arm as 16 × p × (1 − p) / d² for baseline fraction p and absolute difference d. Round up. Label the estimate approximate for 80% power and two-sided 5% significance. Flag sparse outcomes, clustering and interference.
3. Estimate runtime, allow full conversion lag, precommit a read date and guardrails. If infeasible, propose a qualitative check. Do not infer a winner from early movement.

## Deliver

Return a test plan with a feasibility calculation and decision rules. Separate supplied facts from assumptions. Use anonymous examples and keep all work in the conversation. Do not contact anyone, publish or change any records.

## Try it

We have 500 visitors per week, 4% signup and want 5% within a month. Should we split traffic?
