---
"nativewind": patch
---

Generate the safe area classes (`p-safe`, `m-safe`, `inset-safe`, `h-screen-safe`, `pb-safe-offset-4`, etc.) on web. The web preset did not include the safe area plugin, so these classes produced no CSS there. On web they now compile to `env(safe-area-inset-*)` values.
