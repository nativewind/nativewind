# Transforms apply in browser order (react-native-css #576)

Tailwind 4 splits transforms across four CSS properties: `translate-*` sets `translate`, `rotate-<n>` sets `rotate`, `scale-*` sets `scale`, and `rotate-x/y/z-*`, `skew-*` and `transform-[...]` set `transform`. Browsers apply them in a fixed order: translate, rotate, scale, then `transform`. Earlier v5 pre-releases applied `transform` first, then translate, scale, rotate. rc.2 uses the browser order.

The order of classes in `className` still doesn't matter, and transforms on different elements still don't combine.

| Classes on the same element                                                               | Before                    | Now                      |
| ----------------------------------------------------------------------------------------- | ------------------------- | ------------------------ |
| `skew-*`, `rotate-x/y-*` or `transform-[...]` with `translate-*`, `rotate-*` or `scale-*` | skew or 3D rotation first | skew or 3D rotation last |
| `rotate-*` with `scale-x-*` or `scale-y-*`                                                | scale, then rotate        | rotate, then scale       |

## Measured examples

| Classes                      | Before                                     | Now                                            |
| ---------------------------- | ------------------------------------------ | ---------------------------------------------- |
| `translate-x-16 skew-y-12`   | moved 56 right and ~12 down                | moved 56 right                                 |
| `rotate-y-45 translate-x-16` | moved ~40 right                            | moved 56 right                                 |
| `rotate-45 scale-x-150`      | stretched after turning (squashed diamond) | stretched along its own width, then turned 45° |
| `skew-x-12 scale-x-150`      | slanted 12°                                | slanted ~18°                                   |

Uniform `scale-*` with `rotate-*`, and `translate-*` with `rotate-*`, are unaffected.

## Fix

The rc.2 rendering matches the web. If the app relied on the old order, write the transform list explicitly; an arbitrary `transform-[...]` applies in the order written:

```diff
- <View className="skew-x-12 scale-x-150" />
+ <View className="transform-[skewX(12deg)_scaleX(1.5)]" />
```

Remove classes or wrapper views that were added to work around the old order.

## Coming from Nativewind v4

v4 applied translate, rotate, skew, then scale. Only `skew-*` combined with `scale-x-*` or `scale-y-*` differs from v4; the scanner marks those findings. `rotate-x/y-*` are new in Tailwind 4.
