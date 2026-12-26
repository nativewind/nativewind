import postcss from "postcss";
import tailwind from "tailwindcss";

import webPreset from "../tailwind/web";

async function compileWithWebPreset(className: string) {
  const { css } = await postcss([
    tailwind({
      presets: [webPreset],
      content: [{ raw: className }],
    }),
  ]).process("@tailwind utilities;", { from: undefined });

  return css;
}

test("p-safe", async () => {
  const css = await compileWithWebPreset("p-safe");

  expect(css).toContain(".p-safe {");
  expect(css).toContain("padding-top: env(safe-area-inset-top)");
  expect(css).toContain("padding-right: env(safe-area-inset-right)");
  expect(css).toContain("padding-bottom: env(safe-area-inset-bottom)");
  expect(css).toContain("padding-left: env(safe-area-inset-left)");
  expect(css.match(/\.p-safe {/g)).toHaveLength(1);
});

test("mt-safe", async () => {
  const css = await compileWithWebPreset("mt-safe");

  expect(css).toContain(".mt-safe {");
  expect(css).toContain("margin-top: env(safe-area-inset-top)");
  expect(css.match(/\.mt-safe {/g)).toHaveLength(1);
});
