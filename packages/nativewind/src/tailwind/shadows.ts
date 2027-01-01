import flattenColorPalette from "tailwindcss/lib/util/flattenColorPalette";
import { parseBoxShadowValue } from "tailwindcss/lib/util/parseBoxShadowValue";
import toColorValue from "tailwindcss/lib/util/toColorValue";
import transformThemeValue from "tailwindcss/lib/util/transformThemeValue";
import plugin from "tailwindcss/plugin";

// `platformSelect()` encodes its argument as a
// `platformSelect(ios/<value>,android/<value>)` string for the CSS runtime
// to resolve. A box-shadow value is several tokens (and may contain commas,
// e.g. inside `rgba(...)`), so it cannot go through that runtime path.
// Since this plugin runs while CSS is generated per platform
// (`NATIVEWIND_OS` is set), resolve the encoded value to the current
// platform's entry here, falling back to `default` and returning
// `undefined` when nothing matches, mirroring `Platform.select`.
function resolvePlatformSelect(value: any) {
  if (
    typeof value !== "string" ||
    !value.startsWith("platformSelect(") ||
    !value.endsWith(")")
  ) {
    return value;
  }
  const inner = value.slice("platformSelect(".length, -1);
  const specifics: Record<string, string> = {};
  const entries: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < inner.length; index++) {
    const character = inner[index];
    if (character === "(") {
      depth++;
    } else if (character === ")") {
      depth--;
    } else if (
      character === "," &&
      depth === 0 &&
      /^\s*(ios|android|web|windows|macos|native|default)\//.test(
        inner.slice(index + 1),
      )
    ) {
      entries.push(inner.slice(start, index));
      start = index + 1;
    }
  }
  entries.push(inner.slice(start));
  for (const entry of entries) {
    const separator = entry.indexOf("/");
    if (separator === -1) continue;
    specifics[entry.slice(0, separator).trim()] = entry.slice(separator + 1);
  }
  const os = process.env.NATIVEWIND_OS;
  return (os ? specifics[os] : undefined) ?? specifics.default;
}

export const shadows = plugin(({ matchUtilities, theme, ...rest }) => {
  const { addDefaults } = rest as any;
  const boxShadowEntries = Object.entries(theme("boxShadow") ?? {});

  function getElevation(value: any, resolvedValue: any = value) {
    let elevationKey: any = boxShadowEntries.find(
      (entry) => entry[1] === value,
    )?.[0];

    let elevation = theme("elevation")?.[elevationKey];

    if (elevation === undefined) {
      elevation = Number.parseFloat(resolvedValue.split(" ")[2]);
    }

    if (elevation === undefined || Number.isNaN(elevation)) {
      elevation = 0;
    }

    return elevation;
  }

  addDefaults("box-shadow", {
    "--tw-ring-offset-shadow": "0 0 #0000",
    "--tw-ring-shadow": "0 0 #0000",
    "--tw-shadow": "0 0 #0000",
    "--tw-shadow-colored": "0 0 #0000",
  });

  if (process.env.NATIVEWIND_OS === "android") {
    matchUtilities(
      {
        elevation: (value) => {
          return {
            "-rn-elevation": value,
          } as any;
        },
      },
      { values: theme("elevation") },
    );
  }

  matchUtilities(
    {
      shadow: (value) => {
        const resolvedValue = resolvePlatformSelect(value);
        if (resolvedValue === undefined) return;
        const elevation = getElevation(value, resolvedValue);

        let transformValue = transformThemeValue("boxShadow");
        value = transformValue(resolvedValue);
        let ast = parseBoxShadowValue(value);

        const firstValid = ast.find((shadow: any) => shadow.valid);

        if (!firstValid) {
          return;
        }

        const { x, y, blur, color } = firstValid;

        const shadow = {
          "--tw-shadow-color": value === "none" ? "#0000" : color,
          "-rn-shadow-color": "var(--tw-shadow-color)",
          "@rn-move -rn-shadow-offset-width \\&shadow-offset\\.width": "true",
          "-rn-shadow-offset-width": x,
          "@rn-move -rn-shadow-offset-height \\&shadow-offset\\.height": "true",
          "-rn-shadow-offset-height": y,
          "-rn-shadow-radius": blur ?? 0,
          "-rn-shadow-opacity": 1,
        } as any;

        if (process.env.NATIVEWIND_OS === "android") {
          shadow["-rn-elevation"] = elevation;
        }

        return shadow;
      },
    },
    { values: theme("boxShadow"), type: ["shadow"] },
  );

  matchUtilities(
    {
      shadow: (value) => {
        return {
          "--tw-shadow-color": toColorValue(value),
        };
      },
    },
    {
      values: flattenColorPalette(theme("boxShadowColor")),
      type: ["color", "any"],
    },
  );
});
