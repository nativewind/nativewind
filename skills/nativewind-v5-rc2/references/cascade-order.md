# `placeholder:` and `selection:` no longer make class order decide (react-native-css #432)

In browsers, the order of classes in `className` never decides which class wins; specificity and stylesheet order do, so `md:bg-gray-100` beats `bg-white` however they are written. Earlier v5 pre-releases broke this when a `placeholder:` or `selection:` class sat between the two: the class written last won. rc.2 follows the browser rules in any order. Nativewind v4 is unaffected.

Only this pattern was affected:

| Written first                                                                  | Then                                         | Then                        |
| ------------------------------------------------------------------------------ | -------------------------------------------- | --------------------------- |
| a variant class: `active:`, `hover:`, `focus:`, `disabled:`, `md:`, `dark:`, … | `placeholder:*` or `selection:*` without `!` | the base class it overrides |

Any other order already worked, as did `placeholder:text-gray-400!`.

## Measured examples

| `className`                                             | When           | Before | Now      |
| ------------------------------------------------------- | -------------- | ------ | -------- |
| `active:bg-gray-100 placeholder:text-gray-400 bg-white` | pressed        | white  | gray-100 |
| `focus:bg-gray-100 selection:text-blue-200 bg-white`    | focused        | white  | gray-100 |
| `md:bg-gray-100 placeholder:text-gray-400 bg-white`     | `md` and wider | white  | gray-100 |
| `dark:bg-gray-100 placeholder:text-gray-400 bg-white`   | dark mode      | white  | gray-100 |

## Fix

The variant now applies when its condition matches. If a screen only looked right because the variant was ignored, remove the variant:

```diff
- <TextInput className="dark:bg-gray-800 placeholder:text-gray-400 bg-white" />
+ <TextInput className="placeholder:text-gray-400 bg-white" />
```

Undo reordering or `!` added only to work around this. The same applies to hand-written `::placeholder` and `::selection` rules.
