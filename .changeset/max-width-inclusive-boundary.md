---
"react-native-css-interop": patch
---

Treat `max-width`, `max-height`, `max-resolution` and `<=` range media and container queries as inclusive on native. A query such as `@media (max-width: 375px)` now matches when the window is exactly 375 wide, and `@media (max-resolution: 2dppx)` matches on a 2x device, as in CSS.
