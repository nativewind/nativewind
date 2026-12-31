---
"react-native-css-interop": patch
---

Load `@babel/plugin-transform-react-jsx` with `require()` in the Babel preset and declare it as a dependency, so it resolves from `react-native-css-interop` itself instead of the app's Babel root. Under isolated installs (pnpm, Bun) the bare plugin name could not be resolved from the app directory and bundling failed with `MODULE_NOT_FOUND`.
