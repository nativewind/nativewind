# Variables no longer inherit on native (react-native-css #567)

Tailwind 4 builds many utilities from internal `--tw-*` variables. It registers every one of them with `@property … { inherits: false }`; Tailwind 4.1.13 emits 124 such rules and none of them inherit. Browsers therefore keep each value on the element whose class set it. Before rc.2, iOS and Android passed these values down to every descendant. In rc.2 they stay on the element, as on web and in Nativewind v4.

This change doesn't affect an element on its own: in 460 single-element comparisons, it left every style unchanged. Only an element _inside_ another element that set one of these variables renders differently. (Other rc.2 changes do alter single elements, such as `py-*` key names and transform order; see the other references.)

## Two ways an app is affected

**A. A class that only worked through inheritance.** These classes set a variable and nothing else. On their own they do nothing, so they only had a visible effect by leaking into descendants. In rc.2 they must sit on the same element as the class that reads them.

| Class on the ancestor (no effect alone)                                                                                               | Now needs to be on the element with                       |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `shadow-<color>`, `shadow-<color>/<n>`                                                                                                | `shadow`, `shadow-<size>`                                 |
| `inset-shadow-<color>`                                                                                                                | `inset-shadow-<size>`                                     |
| `ring-<color>`, `ring-offset-<n>`, `ring-offset-<color>`, `ring-inset`                                                                | `ring`, `ring-<n>`                                        |
| `inset-ring-<color>`                                                                                                                  | `inset-ring`, `inset-ring-<n>`                            |
| `drop-shadow-<color>`                                                                                                                 | `drop-shadow-<size>`                                      |
| `text-shadow-<color>`                                                                                                                 | `text-shadow-<size>`                                      |
| `border-solid\|dashed\|dotted\|double\|hidden\|none`                                                                                  | `border`, `border-<n>`, `border-<side>`                   |
| `outline-solid\|dashed\|dotted\|double\|hidden\|none`                                                                                 | `outline`, `outline-<n>`                                  |
| `from-*`, `via-*`, `to-*` (stops and positions)                                                                                       | `bg-linear-*`, `bg-radial`, `bg-conic`                    |
| `leading-*` on a View or other container                                                                                              | each `Text` with `text-<size>` (or `text-sm/6` shorthand) |
| `font-*` weight / `tracking-*` on a container, **only if** your `@theme` defines `--text-*--font-weight` / `--text-*--letter-spacing` | each `Text` with `text-<size>`                            |

**B. Nested utilities that were combined by mistake.** Both elements are valid on their own, but before rc.2 the descendant also received the ancestor's values. The rc.2 rendering is the correct one; act only if the app compensated for the old rendering.

| Ancestor                                                                                                              | Descendant                                         | Before rc.2 on native                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `translate-*`, `scale-*`, `rotate-x/y/z-*`, `skew-*`                                                                  | any of those                                       | child got the ancestor's other axes (`-translate-x-1/2` parent + `translate-y-2` child moved the child by -50% on x too)       |
| `blur-*`, `brightness-*`, `contrast-*`, `grayscale`, `hue-rotate-*`, `invert`, `saturate-*`, `sepia`, `drop-shadow-*` | any filter utility                                 | child got the ancestor's filters as well                                                                                       |
| `shadow-*`, `inset-shadow-*`, `ring-*`, `inset-ring-*`, ring offset                                                   | `shadow*`, `inset-shadow*`, `ring*`, `inset-ring*` | child painted the ancestor's ring/shadow layers or colors                                                                      |
| gradient direction or stops                                                                                           | gradient                                           | child used the ancestor's stops (`from-red-500` parent + `bg-linear-to-b to-blue-500` child started from red)                  |
| `leading-*`                                                                                                           | `text-<size>`                                      | child used the ancestor's line height; spacing-based values such as `leading-6` produced huge line heights (`lineHeight: 294`) |
| `border-<style>` / `outline-<style>`                                                                                  | `border*` / `outline*`                             | child took the ancestor's dashed/dotted/none style                                                                             |
| `duration-*`, `ease-*`                                                                                                | `transition*`                                      | probably took the ancestor's timing (not verified on device)                                                                   |

Every class in the first column renders correctly when it shares an element with its reader in rc.2, except `text-shadow-<color>`. That class currently removes the text shadow on native even on the same element, a separate known issue. Moving it is still correct; it just won't render until that's fixed.

## Measured examples (rc.1 engine vs rc.2 engine, child style)

| Parent                        | Child                        | rc.1                            | rc.2                           |
| ----------------------------- | ---------------------------- | ------------------------------- | ------------------------------ |
| `ring-2 ring-red-500`         | `shadow-sm`                  | ring `#fb2c36` + shadow         | shadow only                    |
| `translate-x-4`               | `translate-y-2`              | `translateX: 14, translateY: 7` | `translateX: 0, translateY: 7` |
| `leading-tight`               | `text-sm`                    | `lineHeight: 15.31`             | `lineHeight: 17.5`             |
| `leading-6`                   | `text-base`                  | `lineHeight: 294`               | `lineHeight: 21`               |
| `border-dashed`               | `border`                     | `borderStyle: dashed`           | `borderStyle: solid`           |
| `blur-sm`                     | `brightness-50`              | `blur(8) brightness(50%)`       | `brightness(50%)`              |
| `shadow-black/50`             | `shadow-md`                  | color `#00000080`               | `#0000001a`                    |
| `bg-linear-to-r from-red-500` | `bg-linear-to-b to-blue-500` | from `#fb2c36`                  | from transparent               |

## No change on native

These families are also non-inheriting, but the current native engine doesn't render them, or nothing reads them by default, so there's nothing to update: `backdrop-*`, `mask-*`, `font-variant-numeric` utilities (`tabular-nums`, `ordinal`, …), `space-*`/`divide-*` reverse, `touch-*`, `snap-*`, `border-spacing-*`. `divide-<style>` still applies to children by design.

Web is unchanged: browsers already implement `@property`.

## Your own `@property` rules

The engine now honours `inherits: false` in your CSS too. A value declared on `:root` or an ancestor no longer reaches descendants; they get the rule's `initial-value`. If a variable is meant to theme a subtree, register it with `inherits: true` or remove the `@property` rule. Variables without an `@property` rule, including `@theme` variables, inherit exactly as before.
