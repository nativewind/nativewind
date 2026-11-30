# `py-*` and `px-*` compile to `paddingVertical` and `paddingHorizontal` (react-native-css #580)

Tailwind 4 compiles `py-*` and `px-*` to `padding-block` and `padding-inline`. Earlier v5 pre-releases passed those to React Native as `paddingBlock` and `paddingInline`. rc.2 emits `paddingVertical` and `paddingHorizontal`, which React Native applies to the same edges. This includes arbitrary values (`py-[10px]`, `px-(--gutter)`) and `@apply`. `p-*`, `pt-*`, `pr-*`, `pb-*`, `pl-*`, `ps-*` and `pe-*` are unchanged. Nativewind v4 already emitted per-side padding, so v4 apps are unaffected.

## Android `TextInput`

Every other component renders as before; only the key names change.

Android's `TextInput` uses its EditText theme padding (about 21dp across top and bottom) on every edge without padding. It reads `padding`, `paddingVertical`, `paddingHorizontal` and the single sides, but not `paddingBlock` or `paddingInline`. So in earlier pre-releases `py-*` and `px-*` had no effect on an Android `TextInput`. They now take effect and the input changes size: a `py-2` input measured 42.67dp tall before and 35.81dp now. Edges you don't set still get the theme padding.

## Fix

- Remove workarounds such as `pt-2 pb-2` written in place of `py-2`.
- If an input's height, font size or other padding was tuned to compensate for the theme padding, re-check its size on Android and adjust.
- Update code that reads the old keys: tests (`toHaveStyle({ paddingBlock: 8 })` becomes `paddingVertical: 8`), snapshots, components that read `style.paddingBlock` or `style.paddingInline`, and any `nativeStyleMapping` keyed on either name.

A two-value `padding-block: 4px 8px` still compiles to `paddingBlockStart`/`paddingBlockEnd`. An inline `style={{ paddingBlock: 8 }}` is passed through unchanged, as in plain React Native.
