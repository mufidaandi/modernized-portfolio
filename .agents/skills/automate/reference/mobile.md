# Automating mobile cases - Maestro, Detox, Appium, Flutter, native

Selected by `/automate` when the project's harness targets a phone or tablet.
Return to `SKILL.md` for selection, proof, and reporting; this file supplies
harness detail.

Mobile automation is slower, flakier, and more environment-dependent than web
automation. Automate fewer cases, choose the highest-value flows, and leave the
rest manual without apology.

## Selector policy

Use the platform's accessibility identifier. It is stable, it is what assistive
technology uses, and a missing one is a real accessibility defect worth
reporting.

| Platform | Set it with | Query by |
| --- | --- | --- |
| React Native | `testID` | `testID`, or accessibility label |
| Flutter | `Key("...")` or `Semantics(identifier:)` | `find.byKey`, `find.bySemanticsLabel` |
| iOS native | `accessibilityIdentifier` | identifier |
| Android native | `resource-id`, `contentDescription` | resource id |

Never select by screen coordinates, by index in a list, or by a translated
string. Coordinates break on every screen size, and a translated string breaks
the suite the moment localization lands.

## Maestro

The lowest-friction option, and the default for a new React Native or Expo
harness. Flows are YAML, run against a simulator or a real device, and tolerate
timing well.

```yaml
# .maestro/TC-021-expired-card.yaml
appId: com.example.app
---
- launchApp:
    clearState: true
- tapOn: "Cart"
- tapOn: "Checkout"
- tapOn:
    id: "card-4242"
- tapOn: "Place order"
# Expected result, both halves.
- assertVisible: ".*expired.*"
- assertVisible:
    id: "cart-item"
```

- One flow file per case, named with the case ID.
- `clearState: true` keeps flows independent.
- Maestro retries built into its commands; there is no sleep to add.
- Run with `maestro test .maestro/`.

## Detox

Use it when the project already has it. It is gray-box: it knows when React
Native is idle, which removes most timing flakiness.

```js
it("TC-021 rejects an expired card", async () => {
  await device.launchApp({ newInstance: true });
  await element(by.id("cart-tab")).tap();
  await element(by.id("checkout")).tap();
  await element(by.id("card-4242")).tap();
  await element(by.id("place-order")).tap();

  await expect(element(by.text(/expired/))).toBeVisible();
  await expect(element(by.id("cart-item"))).toBeVisible();
});
```

- Detox needs a debug or release build of the app before the run; the build step
  is part of the documented command.
- `device.launchApp({ newInstance: true })` isolates tests.
- Prefer `by.id` over `by.text` so the suite survives copy changes.

## Flutter integration_test

The native choice for Flutter. Runs on a device or simulator through the same
toolchain as the app.

```dart
// integration_test/tc_021_expired_card_test.dart
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('TC-021 rejects an expired card', (tester) async {
    app.main();
    await tester.pumpAndSettle();

    await tester.tap(find.byKey(const Key('checkout')));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('card-4242')));
    await tester.tap(find.byKey(const Key('place-order')));
    await tester.pumpAndSettle();

    expect(find.textContaining('expired'), findsOneWidget);
    expect(find.byKey(const Key('cart-item')), findsOneWidget);
  });
}
```

- `pumpAndSettle` waits for animations to finish; it is the correct wait, not a
  sleep. It hangs on an infinite animation such as a looping spinner, so pump a
  fixed number of frames in that case.
- Run with `flutter test integration_test/`.
- Widget tests are faster and cover most logic. Reserve `integration_test` for
  cases that genuinely need the whole app.

## Appium

The cross-platform option, and the only one that drives native iOS and Android
from one suite. Choose it when the project targets both from shared test code, or
already runs WebdriverIO.

- Requires an Appium server plus the platform driver: XCUITest for iOS, UiAutomator2
  for Android.
- Slowest of the options. Automate the smallest high-value set.
- For Ionic and Capacitor, most coverage belongs in the web layer through
  Playwright against the built web app. Reserve Appium for the native shell:
  plugins, permissions, deep links, and store builds.

## Native XCUITest and Espresso

Use when the app is native and the team already owns these suites. They are the
fastest and least flaky option per platform, at the cost of writing each case
twice. Follow the existing suite's structure rather than introducing a second
harness alongside it.

## Environment reality

State plainly in the report which of these the run actually had, because each
changes what the result proves:

- simulator or emulator, versus a real device
- which OS versions
- whether a real payment, push notification, biometric, or camera path was
  exercised or stubbed

A green suite on one simulator does not prove the case on the target device
matrix. Say what was covered and what was not.

## Proving a test can fail

`SKILL.md` Step 5 requires this. Invert the assertion, run the single flow,
confirm it fails for the expected reason rather than a selector or build error,
then restore it. On mobile this check matters more than on web: a flow that taps
a missing element often reports a generic timeout that looks like a slow device.

## Artifacts

Keep device logs, screenshots, video recordings, `.app` and `.apk` builds,
signing material, and stored credentials out of Git. Report evidence paths to the
user; `/test-run` references them as cycle evidence.
