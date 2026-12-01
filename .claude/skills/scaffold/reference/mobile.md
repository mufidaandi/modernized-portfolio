# Mobile scaffolding - Flutter, Ionic, React Native and Expo

Selected by `/scaffold` when the target runs on a phone or tablet. Return to
`SKILL.md` for the approval, merge, and verification steps; this file only
supplies stack detail.

Mobile scaffolding has a prerequisite problem the web does not. Check the
toolchain in Step 3 and report what is missing instead of trying to install it.

## Choosing between them

| Stack | Language | UI | Choose it for |
| --- | --- | --- | --- |
| Flutter | Dart | Own rendering engine | One codebase for iOS, Android, web, and desktop with consistent pixels and strong performance |
| Ionic + Capacitor | TypeScript | Web components in a native shell | Reusing web skills and an existing web codebase; content-driven apps |
| React Native / Expo | TypeScript | Real native components | React teams wanting native feel and a large native module ecosystem |

If the plans already describe a web app that also needs to ship to stores,
Ionic with Capacitor reuses that code. If they describe heavy animation, custom
rendering, or offline-first behavior, say that Flutter fits better than a web
shell rather than scaffolding the weaker option silently.

## Flutter

Prerequisites: the Flutter SDK, plus Xcode for iOS and Android Studio with an
SDK and platform tools for Android. Verify with `flutter doctor` and report every
unresolved item.

**Flutter supports in-place creation.** Prefer it; skip the temporary-directory
merge:

```text
flutter create .
```

`flutter create .` derives the package name from the directory, which must be a
valid Dart identifier: lowercase, digits, and underscores only. A directory such
as `my-app` fails. Pass the name explicitly when the directory name is not
valid:

```text
flutter create --project-name my_app .
```

Limit platforms when the plans only call for some:

```text
flutter create --project-name my_app --platforms=ios,android .
```

```text
Dev: flutter run
Build (Android): flutter build apk
Build (iOS): flutter build ios
Analyze: flutter analyze
Tests: flutter test
```

Prove the scaffold with `flutter analyze` and `flutter test`. A full device build
needs a simulator or connected device; when none is available, report that the
device build is unproven rather than claiming it works.

## Ionic with Capacitor

Prerequisites: Node.js. Native builds additionally need Xcode or Android Studio,
but the web layer can be proven without them.

```text
npx @ionic/cli start <name> tabs --type=angular
```

Pick the framework the plans call for: `--type=angular`, `--type=react`, or
`--type=vue`. Starter templates include `blank`, `tabs`, and `sidemenu`. Prefer
`blank` unless the user wants the navigation scaffolding.

Use `npx @ionic/cli` rather than a global install so the scaffold does not change
the user's global toolchain.

Add the native shells only when the plans call for store delivery:

```text
npm install @capacitor/core @capacitor/cli
npx cap init
npx cap add ios
npx cap add android
```

```text
Dev server: npm start (http://localhost:8100)
Build: npm run build
Sync native: npx cap sync
Open native project: npx cap open ios | npx cap open android
```

Prove the scaffold with the web dev server. `npx cap sync` needs a completed web
build first. Do not claim native readiness without opening the platform project.

## React Native with Expo

Prerequisites: Node.js. Expo Go on a device or a simulator proves the app without
a full native toolchain.

```text
npx create-expo-app@latest <name>
```

```text
Dev: npx expo start
Run on Android: npx expo run:android
Run on iOS: npx expo run:ios
```

For the bare React Native CLI instead of Expo, which requires the full native
toolchain up front:

```text
npx @react-native-community/cli@latest init <name>
```

Prefer Expo unless the plans require a native module Expo cannot reach. Say which
one you chose and why.

## After the merge

Confirm these landed and are correct:

- the manifest: `pubspec.yaml` or `package.json`
- platform directories (`ios/`, `android/`) when the stack generated them
- `.gitignore`, merged rather than replaced, and covering build output, `Pods/`,
  `.dart_tool/`, and local signing files
- no `.git/` and no installed dependency tree carried over from the temporary
  directory
- no signing certificates, keystores, provisioning profiles, or API keys

Then follow `SKILL.md` Step 6. State plainly which surfaces are proven and which
need a device or simulator the environment does not have. Device harnesses come
later through `/tests mobile`.
