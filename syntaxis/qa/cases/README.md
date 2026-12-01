# Test cases

Designed test cases live here, one file per area, written by `/test-cases`.

Each case carries a durable `TC-NN` identifier that is sequential across this
whole directory, never reused and never renumbered. A case that no longer applies
is marked `retired` in its header line rather than deleted, so its identifier
stays meaningful in older test-run records.

The header line is the machine-readable contract:

    ### TC-014 [P1] manual - Checkout rejects an expired card

The third field is the automation status: `manual`, `automated`, or `retired`.
`/automate` owns the move from `manual` to `automated` and records the spec path.

_Empty until you run `/test-cases`._
