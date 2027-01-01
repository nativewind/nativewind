---
"nativewind": patch
---

Preserve the caller's Metro config type in `withNativeWind` so Expo's `MetroConfig` can be passed and returned without a cast, and stop requiring `getCSSForPlatform` in its options.
