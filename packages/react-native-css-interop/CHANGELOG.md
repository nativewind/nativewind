# react-native-css-interop

## 0.2.8

### Patch Changes

- 74e5f02: Keep a Pressable `style` function when a `className` is also set. The className styles are applied first and the function's result on top of them, instead of the function being dropped. On an animated component (one with a transition or animation class), the function is still dropped so Reanimated doesn't crash.

## 0.2.7

### Patch Changes

- de88129: Support the Expo SDK 57 toolchain while preserving the Nativewind v4 Tailwind 3 configuration and public entry points.

  Keep Reanimated hooks in a stable component when animations are added after mount. Handle the React Native Appearance unspecified value, fix box shadow compiler fallthrough, update Metro transformer types, and select the Reanimated plugin entry that supports both Reanimated 3 and Reanimated 4.

  Update the source test environment to React 19 and React Native 0.86. Add focused regression tests and retain the existing consumer peer minimums. No release candidate is required.

## 0.2.6

### Patch Changes

- eb31af8: Fix dev hot-reload of new utility classes on Metro 0.83+ (Expo SDK 55/56)

  The dev-mode haste "change" event now emits the `modifiedFiles` key (which Metro 0.83.6+ / 0.84.3+ reads) with a path relative to `rootDir`, instead of `changedFiles` with an absolute path. This stops the swallowed `modifiedFiles is not iterable` error and ensures the regenerated CSS virtual module is actually matched in Metro's graph and delivered to the connected client — so newly-added utility classes apply via Fast Refresh without a manual Metro restart.

## 0.2.5

### Patch Changes

- 64c9f04: Add metro-file-map forward compatibility

## 0.2.4

### Patch Changes

- 3138724: Add Roninidevs Nativewind banner to the top of the README
- f69ec4c: Update repository and bugs URLs from marklawlor/nativewind to nativewind/nativewind

## 0.2.3

### Patch Changes

- af3cdd0: Remove cssInterop registration for deprecated SafeAreaView from react-native. The import triggered a deprecation warning for all users, even those not using SafeAreaView. The SafeAreaView from react-native-safe-area-context remains supported.

## 0.2.2

### Patch Changes

- b1c1378: fix: preserve ref in react19

## 0.2.0

### Minor Changes

- fb4503d: Fixes for RN 0.81 and reanimated 4

## 0.1.22

### Patch Changes

- 0bb61b4: Fix incorrect template string in platformPath

## 0.1.21

### Patch Changes

- 5510db3: Fix building apps locally on windows
- 6fdf899: Fix crash when 'react-native-safe-area-context' is not installed
- 04212e8: Change lightningcss to be a version range
