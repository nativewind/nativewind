---
"react-native-css-interop": patch
---

Cancel running animations when a component unmounts. Infinite `animate-*` classes (e.g. `animate-pulse`) kept running on the UI thread after the component was removed.
