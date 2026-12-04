---
"react-native-css-interop": patch
---

Keep a Pressable `style` function when a `className` is also set. The className styles are applied first and the function's result on top of them, instead of the function being dropped. On an animated component (one with a transition or animation class), the function is still dropped so Reanimated doesn't crash.
