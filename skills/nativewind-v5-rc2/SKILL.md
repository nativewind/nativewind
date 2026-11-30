---
name: nativewind-v5-rc2
description: Find and fix code affected by the Nativewind 5.0.0-rc.2 breaking changes in an app on an earlier Nativewind v5 pre-release (preview or rc.0/rc.1). Covers Tailwind variables that no longer leak to descendants, browser-order transforms, py-*/px-* on Android TextInput, and placeholder:/selection: cascade order. Asks before editing.
---

# Nativewind v5 rc.2 breaking changes

This skill covers four rc.2 changes to native rendering, each now matching the browser. rc.2 has other breaking changes that this skill does not scan for that predominately do not affect Tailwind users but may affect custom CSS. Each of the four fixes a v5 regression from Nativewind v4 or brings native closer to the web. Apps on Nativewind v4 are unaffected except for `skew-*` combined with `scale-x-*` or `scale-y-*`.

| Change                                                                                                  | Reference                                                     |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Tailwind `--tw-*` variables stop at the element that sets them                                          | [variable-inheritance.md](references/variable-inheritance.md) |
| `translate`, `rotate`, `scale` and `transform` apply in browser order                                   | [transform-order.md](references/transform-order.md)           |
| `py-*`/`px-*` compile to `paddingVertical`/`paddingHorizontal`, which an Android `TextInput` now honors | [textinput-padding.md](references/textinput-padding.md)       |
| A `placeholder:`/`selection:` class no longer lets class order override a variant                       | [cascade-order.md](references/cascade-order.md)               |

Read the reference for each kind of finding before proposing a change to it.

## Ask before editing

This skill finds and explains. **Do not edit the app until the user approves.** Present the findings grouped by kind, with the fix you propose for each, and ask which to apply. Many findings need no change, because rc.2 renders correctly and the old rendering was the bug.

## Inspect

1. Confirm the app uses Nativewind v5 with Tailwind 4 and is on a pre-release older than rc.2. For a Nativewind v4 or Tailwind 3 app, use the `nativewind-v4-to-v5` skill instead. In that case only the `skew-*` with `scale-x/y-*` transform findings are relevant.
2. Run the read-only scanner from the app root and keep its output outside the app:

   ```sh
   node <skill-directory>/scripts/scan.mjs /absolute/path/to/app > nativewind-rc2-scan.txt
   ```

   Pass extra source directories after the app path if components live outside it, such as monorepo packages the app imports. The scanner warns about any `@source` directory in the app's CSS that it did not scan. It skips `.web.*` files and `web:` classes, which render as before. Add `--json` for machine-readable output. The scanner loads the app's own `typescript` package and never changes files.

3. The scanner follows JSX nesting within one file and the strings inside `cn`/`clsx`/`twMerge`/`cva`/`tv`. It does not follow classes passed through props to components in other files, or class names built at runtime. Also search for components that accept `className` (or `*ClassName`) and forward it, especially wrappers around `TextInput` and components whose inner elements read a class their callers pass.

## Findings and fixes

- **`modifier-only`** (inheritance): a class such as `shadow-red-500`, `ring-offset-2`, `border-dashed`, `from-*` or `leading-tight` sits on a container while the class that reads it is on a descendant. It now does nothing there. Move it onto the reading element and keep its variant prefixes and opacity modifier. If it has no reader, it was dead code; remove it. For `leading-on-container`, put `leading-*` on each `Text`, or use the `text-sm/6` shorthand.
- **`nested`** (inheritance): a descendant used to receive its ancestor's transforms, filters, shadows, rings, gradient stops or line height as well as its own. rc.2 is right. Propose a change only where the app compensated for the old rendering, or where the combined look was intended, in which case the descendant should carry the combined classes itself.
- **`transform-order`**: several transform classes on one element now compose in browser order. Usually no change is needed. If the old look was intended, write an explicit `transform-[...]` list. Findings marked "also differs from Nativewind v4" matter for v4 upgrades too.
- **`cascade-order`**: a variant class (`active:`, `dark:`, `md:`, …) used to lose to a base class written after a `placeholder:`/`selection:` class. It now applies. Ask the user whether the variant is meant to apply; if not, remove it. Undo reordering or `!` that was added as a workaround.
- **`textinput-padding`**: `py-*`/`px-*` on an input now replaces Android's theme padding (about 21dp across top and bottom), so the input gets smaller. `padding-pair-on-input` marks inputs with matching `pt-N pb-N` or `pl-N pr-N`, which may have been written in place of `py-N`/`px-N` to work around this; check the history (often the v5 migration commit) before proposing `py-N`/`px-N`, since both render the same in rc.2. Re-check inputs whose sizing was tuned to make up for the old padding. `.ios.*` files and `ios:` classes never reach Android and are not reported.
- **`paddingBlock/paddingInline reads`**: tests, snapshots, style readers or `nativeStyleMapping` entries keyed on the old names. Change them to `paddingVertical`/`paddingHorizontal`. Two-value forms and inline `style` props are unchanged.
- **Custom `@property` rules with `inherits: false`**: values set on `:root` or an ancestor no longer reach descendants. If the variable themes a subtree, use `inherits: true` or remove the rule.

`transition-timing` findings (`duration-*`/`ease-*` on an ancestor) are not verified on device; check those animations by eye.

## Verify

- After upgrading the packages, restart Metro with a cleared cache.
- Re-run the scanner. Any finding that remains should be one the user chose to keep, with the reason noted.
- Compare each screen that had a finding on iOS and Android against screenshots taken before the upgrade. Check inputs on Android specifically. Web needs no change, because browsers already behaved this way.
- Report what changed, which findings were left as they are and why, and which screens could not be checked. A clean scan does not prove that rendering is correct.
