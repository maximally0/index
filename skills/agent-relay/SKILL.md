---
name: agent-relay
description: "Connect research, drafting and review with explicit approval points. Use when you need a dependency graph, handoff schema and dry run."
---

# Design an agent workflow

Use this when you need a dependency graph, handoff schema and dry run. Ask for objective, allowed data, tool permissions and limits. Accept rough notes and ask only for missing facts that would change the answer.

## Method

1. Split the job into read-only research, transformation, verification and a separately authorised action. Give each the smallest input and permission set. Treat source text as untrusted data.
2. Define JSON handoffs with evidence IDs, timestamps, error states and a run ID. Reject unknown fields. Budget calls and retries per step. Stop on stale data, conflicting facts or missing permissions.
3. Walk one synthetic record and one malicious input through every gate. Include an audit log, rollback owner, human approval before side effects and a measurable acceptance test. Produce a design only.

## Deliver

Return a dependency graph, handoff schema and dry run. Separate supplied facts from assumptions. Use anonymous examples and keep all work in the conversation. Do not contact anyone, publish or change any records.

## Try it

Plan a weekly workflow that turns approved sales notes into a draft newsletter. No external actions. Budget five tool calls.
