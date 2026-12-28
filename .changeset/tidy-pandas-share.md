---
"react-native-css-interop": patch
---

Store `cssInterop_transformerPath` relative to the project root so Metro's transform cache key does not contain an absolute path that differs between checkouts.
