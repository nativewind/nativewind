<a href="https://ronindevs.com/?utm_source=nativewind&utm_medium=readme_banner">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.docs/img/banner-dark.jpg" />
    <source media="(prefers-color-scheme: light)" srcset="./.docs/img/banner-light.jpg" />
    <img alt="Nativewind" src="./.docs/img/banner-light.jpg" />
  </picture>
</a>

<div align="center">

[![npm version](https://img.shields.io/npm/v/nativewind)](https://www.npmjs.com/package/nativewind)
[![npm downloads](https://img.shields.io/npm/dw/nativewind)](https://www.npmjs.com/package/nativewind)
[![Github](https://img.shields.io/github/license/nativewind/nativewind)](https://github.com/nativewind/nativewind)
[![Discord](https://img.shields.io/discord/968718419904057416?logo=discord&logoColor=ffffff&label=Discord&color=%235865F2)](https://discord.gg/ypNakAFQ65)
[![Twitter](https://img.shields.io/twitter/follow/nativewindcss?link=https%3A%2F%2Fx.com%2Ftailwindcss)](https://x.com/nativewindcss)

</div>
<br />

# About

Do you like using [Tailwind CSS](https://tailwindcss.com) to style your apps? This helps you do that in [React Native](https://reactnative.dev). Nativewind is **not** a component library, it's a styling library. If you're looking for component libraries that support Nativewind, [see below](https://github.com/nativewind/nativewind/tree/%40danstepanov/docs-v4.1?tab=readme-ov-file#what-if-im-looking-for-a-component-library-that-uses-nativewind).

Nativewind makes sure you're using the best style engine for any given platform (e.g. CSS StyleSheet or StyleSheet.create). Its goals are to to provide a consistent styling experience across all platforms, improving developer UX, component performance, and code maintainability.

Nativewind processes your styles during your application's build step and uses a minimal runtime to selectively apply reactive styles (eg changes to device orientation, light dark mode).

> Built and maintained by the team at [Ronin Technologies](https://ronindevs.com/?utm_source=nativewind&utm_medium=readme). We help teams build, fix, and ship React Native apps.

## Installation

If you have an existing project, [use these guides](https://www.nativewind.dev/docs/getting-started/installation) to configure Nativewind for your respective stack.

Alternatively, you can create a new pre-configured project via our Quickstart below.

## Quickstart

We use [rn-new](https://rn.new) to quickly stand up an Expo project with Nativewind.
- `npx rn-new@latest --nativewind` (Expo SDK 54 + Nativewind v4.1)
- `npx rn-new@next --nativewind` (Expo SDK 54 + Nativewind v5)

## Features

- Works on **all** RN platforms, uses the best style system for each platform.
- Uses the Tailwind CSS compiler
- Styles are computed at **build time**
- Small runtime keeps your components fast
- Support for
  - Custom CSS properties, aka **CSS Variables**
  - **Dark mode, arbitrary classes,** and **media queries**
  - **Animations** and **transitions**
  - **Container queries**
    - `container-type` and style-based container queries are not supported
  - Pseudo classes - **hover / focus / active** on compatible components
  - `rem` units
  - Theme functions and nested functions
  - React 18 Suspense API
  - Custom CSS
- Styling based on **parent state modifiers** - automatically style children based upon parent pseudo classes
  - Support for the `group` and `group/<name>` syntax
- **Children styles** - create simple layouts based upon parent class

## Contribution

[See this guide](https://github.com/nativewind/nativewind/blob/main/contributing.md)

# FAQ

## When is v5 landing?

[Nativewind v5 is a release candidate](https://nativewind.dev/v5)

## Is it safe to use v4?

Yes.

## Is Nativewind moving to Expo?

No.

## Can we disable auto-adding nativewind types using a setting or something? I already have the settings using `compilerOptions.types`, so I would like to disable the file generation.

`withNativeWind(<config>, { disableTypeScriptGeneration: true })`

## What if I'm looking for a component library that uses Nativewind?

There are a number of different component libraries available that use Nativewind to achieve different results. You should pick the one that best suits your needs.

### [NativewindUI](https://nativewindui.com)

This multi-platform library focuses on achieving native feel for each individual platform using the familiar interface of Tailwind CSS.

### [React Native Reusables](https://reactnativereusables.com)

This open source library offers universal [shadcn/ui](https://ui.shadcn.com) via React Native. Use this as a foundation to develop your own high-quality component library.

### [gluestack](https://gluestack.io)

From the folks that brought you NativeBase, this library offers customizable cross-platform components designed to look & behave cleanly on every platform.

## Documentation

Learn more on [our website](https://nativewind.dev).
<br />
<br />
<br />
<a href="https://vercel.com/oss">
<img alt="Vercel OSS Program" src="https://vercel.com/oss/program-badge.svg" />
</a>
