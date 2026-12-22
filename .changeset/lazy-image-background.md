---
"react-native-css-interop": patch
---

Register `ImageBackground` when it is first rendered instead of at startup, so apps that don't use it no longer log React Native's deprecation warning for it.
