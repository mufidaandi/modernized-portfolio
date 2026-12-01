# Client quote template

The structure for `quote.md`. Every amount is copied exactly from the
"Client figures" section of `costing.md`. Never compute, round, or adjust a
figure here.

Show prices, scope, and terms. Leave out hours, rates, overhead percentages,
contingency, rounding, and the effort range unless the user chose to show
hours. For time and materials, show the rate and the price range instead of
phase prices, and say what happens when the range is reached.

Write in the client's language and vocabulary from the mock-up. Keep it to
what a client reads in five minutes.

```markdown
# Quotation: <project name>

| | |
| --- | --- |
| Prepared for | <client business name> |
| Prepared by | <your business name and contact> |
| Quote number | Q-<YYYYMMDD>-<client-slug> |
| Date | <YYYY-MM-DD> |
| Valid until | <date + validity, default 30 days> |
| Status | Draft |

## Summary

Two or three sentences: what will be built, who uses it, and the outcome for
the business. Mention the clickable mock-up they reviewed, with its link if
the user gave one.

## Scope and price

| Phase | What you get | Price |
| --- | --- | ---: |
| 1. <phase> | <deliverables in plain words, matching the mock-up's screens and flows> | <price> |
| **Subtotal** | | **<subtotal>** |
| Discount | | <discount, if any> |
| <tax label> (<pct>) | | <tax, if any> |
| **Total** | | **<total>** |

## Optional add-ons

Not included in the total. Each can be added now or later.

| Add-on | Price |
| --- | ---: |

## Ongoing costs

| Item | Amount |
| --- | ---: |

## Timeline

About <N> weeks from kickoff and receipt of the deposit. Key milestones in
order, without calendar dates unless the user gave a start date.

## Payment schedule

| Milestone | Share | Amount |
| --- | ---: | ---: |

## Assumptions

The facts this price depends on, such as the platform, number of branches,
integrations, who supplies content and data, and how quickly feedback comes
back.

## Not included

Everything a client might reasonably expect but is not priced, such as
native apps, hardware, third-party fees, data entry, and new features after
sign-off. Name the change process: new scope is quoted separately.

## After launch

Warranty or support period, training, and handover, exactly as priced.

## Acceptance

To proceed, sign below and return this quote with the deposit.

Client: ______________________  Date: __________

<your business>: ______________________  Date: __________
```

Change "Status" from Draft only when the user says the quote is final. The
template is not legal advice; the user is responsible for their terms.
