---
"react-native-css-interop": patch
---

Stop mutating a component's `style` array when adding its `className` styles. The web `cssInterop` and the native `remapProps` pushed into the caller's array, so a memoized or constant style array kept every class it was ever given and grew on every render. Changing the `className` left the previous classes applied (#1860).
