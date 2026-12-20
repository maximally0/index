---
name: handoff-map
description: "Define what should happen to every lead, including duplicates and failures. Use when you need a routing table, event contract and failure tests."
---

# Design a lead handoff

Use this when you need a routing table, event contract and failure tests. Ask for sample records, ownership rules and service hours. Accept rough notes and ask only for missing facts that would change the answer.

## Method

1. Define canonical account and contact keys, required fields, data minimisation and consent status. Check suppression before enrichment or routing. Send ambiguous identity to review.
2. Assign one owner per state, deadlines in the team’s time zone and an escalation path. Specify an idempotency key, event version and retry ceiling.
3. Dry-run a duplicate, an out-of-order event, a revoked permission and a missing owner. Show the state before and after each. No writes or sends.

## Deliver

Return a routing table, event contract and failure tests. Separate supplied facts from assumptions. Use anonymous examples and keep all work in the conversation. Do not contact anyone, publish or change any records.

## Try it

Model a form that can fire twice. Existing customers go to success, new accounts to sales, missing domains to review.
