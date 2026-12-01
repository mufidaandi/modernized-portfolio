# Automating web cases - Playwright, Cypress, WebdriverIO

Selected by `/automate` when the project's harness targets a browser. Return to
`SKILL.md` for selection, proof, and reporting; this file supplies harness
detail.

Match the harness the project already has. Never migrate a project from one
runner to another as a side effect of automating a case.

## Selector policy

This is the single biggest cause of a suite people stop trusting. In priority
order:

1. **Role and accessible name.** `getByRole("button", { name: "Checkout" })`.
   It breaks when the user-visible contract breaks, which is exactly right, and
   it fails when the control is inaccessible, which is a real defect.
2. **Label, placeholder, or visible text**, for controls without a clear role.
3. **A dedicated test attribute**, such as `data-testid`, when the element has no
   stable accessible handle. Adding the attribute to the application is a small,
   legitimate change; say so in the report.
4. **Never CSS structure**, generated class names, `nth-child`, or XPath through
   the DOM tree. Those encode layout, and layout is meant to change.

## Playwright

The default for a new harness. Test a case:

```ts
import { expect, test } from "@playwright/test";

test("TC-014 checkout rejects an expired card", async ({ page }) => {
  await page.goto("/cart");
  await page.getByRole("button", { name: "Checkout" }).click();
  await page.getByRole("radio", { name: /ending 4242/ }).check();
  await page.getByRole("button", { name: "Place order" }).click();

  // Expected result, both halves.
  await expect(page.getByRole("alert")).toContainText("expired");
  await expect(page.getByRole("listitem")).toHaveCount(1);
});
```

Points that matter:

- Playwright's `expect` auto-waits and retries until its timeout. Use it instead
  of a manual wait. `await page.waitForTimeout(...)` is the fixed sleep the skill
  forbids.
- Use `webServer` in `playwright.config.ts` so the suite owns the app lifecycle,
  but only when the project has a safe documented command and no harness already
  starts one.
- Reuse authentication through a storage-state setup project rather than logging
  in inside every test. Keep the state file out of Git.
- `--project` runs one browser; the case's **Platforms** field decides which
  browsers a case needs. Do not run three engines by default when the plan names
  one.

## Cypress

Use it when the project already has it.

```ts
describe("checkout", () => {
  it("TC-014 rejects an expired card", () => {
    cy.visit("/cart");
    cy.findByRole("button", { name: "Checkout" }).click();
    cy.findByRole("radio", { name: /ending 4242/ }).check();
    cy.findByRole("button", { name: "Place order" }).click();

    cy.findByRole("alert").should("contain.text", "expired");
    cy.findByRole("listitem").should("have.length", 1);
  });
});
```

- Cypress retries assertions but not arbitrary code. Never chain off a value read
  before the state settles.
- `cy.wait(<number>)` is a fixed sleep; wait on the route or the assertion instead.
- Cypress runs in one browser tab per spec and cannot drive multiple origins in
  one test without `cy.origin`. A case crossing an external identity provider may
  have to stay manual; say so rather than weakening it.

## WebdriverIO

Use it when the project already has it, typically because the same harness also
drives mobile through Appium.

```ts
it("TC-014 rejects an expired card", async () => {
  await browser.url("/cart");
  await $("button=Checkout").click();
  await expect($("[role=alert]")).toHaveText(expect.stringContaining("expired"));
});
```

- WebdriverIO's `expect` auto-waits. `browser.pause(...)` is a fixed sleep.
- Its shared Appium path is the reason to keep it: one harness, one reporting
  format, web and device. That is a real argument for reuse, not for migration.

## Proving a test can fail

`SKILL.md` Step 5 requires this. The cheapest reliable method:

1. Invert the assertion, for example `not.toContainText("expired")`.
2. Run that single test and confirm it fails for the expected reason, not from a
   selector error or a timeout.
3. Restore the assertion and confirm it passes again.

A test that fails with "element not found" during this check is asserting on a
selector that never matched, and it was never covering the case.

## Artifacts

Keep traces, videos, screenshots, reports, and stored authentication out of Git.
Add them to `.gitignore` when the harness writes them and the project does not
already ignore them. Report generated evidence paths to the user; `/test-run`
references them as cycle evidence.
