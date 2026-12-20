# Skill submission template

Replace this example with your own method. Use `skills/review-no-shows/` as the folder name for the example.

## SKILL.md

```markdown
---
name: review-no-shows
description: "Find where confirmed bookings fail to turn into attendance. Use when an event team has a registration log and attendance totals."
---

# Review no-shows

Ask for the event date, anonymous confirmation counts, cancellations, attendance and reminder timing. Confirm that every count covers the same event. Stop if check-ins include walk-ins that have not been separated.

## Method

1. Deduplicate confirmations by booking ID. Remove cancellations recorded before the cutoff. Show the eligible count.
2. Divide absent eligible bookings by all eligible bookings. If the denominator is zero, say the rate is undefined.
3. Separate observation from explanation. Compare time bands only when timestamps are present. Suggest a small follow-up check.

## Example

Of 50 unique confirmations, 10 cancelled in time and 32 attended. Expect 8 no-shows out of 40 eligible bookings, or 20%. Do not contact attendees.
```

## index-meta.json

```json
{
  "name": "Review no-shows",
  "description": "Calculate an event’s no-show rate after cancellations.",
  "category": "Analytics",
  "subcategory": "Events",
  "difficulty": "Intermediate",
  "mode": "Instructions",
  "cost": "Free",
  "dependencies": [],
  "inputs": ["Anonymous confirmations, cancellations and attendance"],
  "outputs": ["Eligible count, absence rate and next check"],
  "prompts": ["How many people missed our class after cancellations?", "Check this attendance calculation for double counting."],
  "author": "your-handle"
}
```

Use a category from [the directory](catalogue.md). Levels are Beginner, Intermediate, Advanced or Expert. Modes are Instructions, Check tools or Scripts. For the latter two, list dependencies and specify costs. Imported work also requires a `source` object with repository, full commit revision, source path and license. See [an example](../skills/copywriting/index-meta.json).
