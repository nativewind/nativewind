import { dirname } from "node:path";

import { Platform } from "react-native";

import tailwind from "@tailwindcss/postcss";
import { screen } from "@testing-library/react-native";
import postcss from "postcss";
import { View } from "react-native-css/components";

import { render, renderSimple } from "../test-utils";

const originalOS = Platform.OS;

function setPlatformOS(os: "ios" | "android") {
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: os,
  });
}

afterEach(() => {
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: originalOS,
  });
});

const expectedDefaults = {
  ios: {
    "font-sans": "System",
    "font-serif": "Georgia",
    "font-mono": "Menlo",
  },
  android: {
    "font-sans": "SystemAndroid",
    "font-serif": "sans-serif",
    "font-mono": "monospace",
  },
} as const;

describe.each(["ios", "android"] as const)("Platform: %s", (os) => {
  beforeEach(() => {
    setPlatformOS(os);
  });

  describe.each([false, true])("CSS optimization: %s", (optimize) => {
    test.each(["font-sans", "font-serif", "font-mono"] as const)(
      "default %s uses the platform font",
      async (className) => {
        expect(
          await renderSimple({ className, optimize, preflight: false }),
        ).toStrictEqual({
          props: {
            style: { fontFamily: expectedDefaults[os][className] },
          },
        });
      },
    );

    test("@theme overrides --font-sans, --font-serif, and --font-mono", async () => {
      const extraCss = `
        @theme {
          --font-sans: "Courier";
          --font-serif: "Palatino";
          --font-mono: "Fira Code";
        }
      `;

      await render(
        <>
          <View testID="sans" className="font-sans" />
          <View testID="serif" className="font-serif" />
          <View testID="mono" className="font-mono" />
        </>,
        { extraCss, optimize, preflight: true },
      );

      expect(screen.getByTestId("sans").props.style).toStrictEqual({
        fontFamily: "Courier",
      });
      expect(screen.getByTestId("serif").props.style).toStrictEqual({
        fontFamily: "Palatino",
      });
      expect(screen.getByTestId("mono").props.style).toStrictEqual({
        fontFamily: "Fira Code",
      });
    });

    test(":root after imports still overrides --font-sans, --font-serif, and --font-mono", async () => {
      const extraCss = `
        :root {
          --font-sans: "Courier";
          --font-serif: "Palatino";
          --font-mono: "Fira Code";
        }
      `;

      await render(
        <>
          <View testID="sans" className="font-sans" />
          <View testID="serif" className="font-serif" />
          <View testID="mono" className="font-mono" />
        </>,
        { extraCss, optimize, preflight: true },
      );

      expect(screen.getByTestId("sans").props.style).toStrictEqual({
        fontFamily: "Courier",
      });
      expect(screen.getByTestId("serif").props.style).toStrictEqual({
        fontFamily: "Palatino",
      });
      expect(screen.getByTestId("mono").props.style).toStrictEqual({
        fontFamily: "Fira Code",
      });
    });
  });

  test("@theme before nativewind/theme still overrides the platform default", async () => {
    const css = `
      @import "tailwindcss/theme.css" layer(theme);
      @import "tailwindcss/utilities.css" layer(utilities) source(none);
      @theme {
        --font-sans: "Courier";
      }
      @import "./theme.css";
      @source inline("font-sans");
      @source inline("font-serif");
    `;

    await render(
      <>
        <View testID="sans" className="font-sans" />
        <View testID="serif" className="font-serif" />
      </>,
      { css },
    );

    expect(screen.getByTestId("sans").props.style).toStrictEqual({
      fontFamily: "Courier",
    });
    expect(screen.getByTestId("serif").props.style).toStrictEqual({
      fontFamily: expectedDefaults[os]["font-serif"],
    });
  });

  test("a scoped CSS variable override takes precedence over the platform default", async () => {
    const extraCss = `
      .custom-font {
        --font-sans: "Courier";
      }
    `;

    await render(
      <>
        <View testID="default" className="font-sans" />
        <View className="custom-font">
          <View testID="scoped" className="font-sans" />
        </View>
      </>,
      { extraCss, sourceInline: ["font-sans", "custom-font"] },
    );

    expect(screen.getByTestId("default").props.style).toStrictEqual({
      fontFamily: expectedDefaults[os]["font-sans"],
    });
    expect(screen.getByTestId("scoped").props.style).toStrictEqual({
      fontFamily: "Courier",
    });
  });
});

test("compiled CSS preserves Tailwind web font fallbacks when not overridden", async () => {
  const input = `
    @import "tailwindcss/theme.css" layer(theme);
    @import "tailwindcss/utilities.css" layer(utilities) source(none);
    @import "./theme.css";
    @source inline("font-sans");
    @source inline("font-serif");
    @source inline("font-mono");
  `;

  const { css } = await postcss([
    tailwind({ base: Date.now().toString() }),
  ]).process(input, { from: dirname(__dirname) });

  const normalized = css.replace(/\s+/g, " ");

  expect(normalized).toContain(
    "--font-sans: var( --nativewind-font-sans, ui-sans-serif",
  );
  expect(normalized).toContain(
    "--font-serif: var( --nativewind-font-serif, ui-serif",
  );
  expect(normalized).toContain(
    "--font-mono: var( --nativewind-font-mono, ui-monospace",
  );
  expect(normalized).toContain("--nativewind-font-sans: System;");
  expect(normalized).toContain("--nativewind-font-sans: SystemAndroid;");
});
