# nativewind

## 4.2.8

### Patch Changes

- Updated dependencies [74e5f02]
  - react-native-css-interop@0.2.8

## 4.2.7

### Patch Changes

- de88129: Support the Expo SDK 57 toolchain while preserving the Nativewind v4 Tailwind 3 configuration and public entry points.

  Keep Reanimated hooks in a stable component when animations are added after mount. Handle the React Native Appearance unspecified value, fix box shadow compiler fallthrough, update Metro transformer types, and select the Reanimated plugin entry that supports both Reanimated 3 and Reanimated 4.

  Update the source test environment to React 19 and React Native 0.86. Add focused regression tests and retain the existing consumer peer minimums. No release candidate is required.

- Updated dependencies [de88129]
  - react-native-css-interop@0.2.7

## 4.2.6

### Patch Changes

- Updated dependencies [eb31af8]
  - react-native-css-interop@0.2.6

## 4.2.5

### Patch Changes

- Updated dependencies [64c9f04]
  - react-native-css-interop@0.2.5

## 4.2.4

### Patch Changes

- 3138724: Add Roninidevs Nativewind banner to the top of the README
- f69ec4c: Update repository and bugs URLs from marklawlor/nativewind to nativewind/nativewind
- Updated dependencies [3138724]
- Updated dependencies [f69ec4c]
  - react-native-css-interop@0.2.4

## 4.2.3

### Patch Changes

- Updated dependencies [af3cdd0]
  - react-native-css-interop@0.2.3

## 4.2.2

### Patch Changes

- b1c1378: fix: preserve ref in react19
- Updated dependencies [b1c1378]
  - react-native-css-interop@0.2.2

## 4.2.0

### Minor Changes

- fb4503d: Fixes for RN 0.81 and reanimated 4

### Patch Changes

- Updated dependencies [fb4503d]
  - react-native-css-interop@0.2.0

## 4.1.23

### Patch Changes

- 0bb61b4: Fix incorrect template string in platformPath
- Updated dependencies [0bb61b4]
  - react-native-css-interop@0.1.22

## 4.1.22

### Patch Changes

- 5510db3: Fix building apps locally on windows
- 6fdf899: Fix crash when 'react-native-safe-area-context' is not installed
- 04212e8: Change lightningcss to be a version range
- Updated dependencies [5510db3]
- Updated dependencies [6fdf899]
- Updated dependencies [04212e8]
  - react-native-css-interop@0.1.21

## 4.0.0

### Patch Changes

- fix existing directory error

## 2.0.11

### Patch Changes

- 671897b: fix: useInteraction types
- ca00130: fix: add missing flexBasis from flex-1

## 2.0.10

### Patch Changes

- 1986508: fix: unable to find styles console warning

## 2.0.9

### Patch Changes

- 2b74fa9: fix: stop compiling styles during mode:transformOnly

## 2.0.8

### Patch Changes

- 04a8f5c: fix: never cache user tailwind.config.js

## 2.0.7

### Patch Changes

- a338703: fix: remove addExternalDependency from babel

## 2.0.6

### Patch Changes

- e1b6e6b: fix: filter out null values when rendering styled children #214

## 2.0.5

### Patch Changes

- 6ed9d3a: improve babel cache invalidation
