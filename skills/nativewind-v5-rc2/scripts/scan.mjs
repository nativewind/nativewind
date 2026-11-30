#!/usr/bin/env node
// Finds Nativewind v5 class usage whose native rendering changes in Nativewind 5.0.0-rc.2:
//   - Tailwind's internal variables stop inheriting (react-native-css #567)
//   - translate/rotate/scale/transform apply in browser order (#576)
//   - py-*/px-* compile to paddingVertical/paddingHorizontal (#580)
//   - placeholder:/selection: classes no longer make className order decide the cascade (#432)
// Usage: node scan.mjs /absolute/path/to/app [more source dirs...] [--json]
// Read-only. Requires the app's own `typescript` package to parse TSX/JSX.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const roots = args.filter((a) => a !== "--json");
if (!roots.length) {
  console.error(
    "Usage: node scan.mjs /absolute/path/to/app [dirs...] [--json]",
  );
  process.exit(1);
}
const appRoot = path.resolve(roots[0]);
let ts;
try {
  ts = createRequire(path.join(appRoot, "package.json"))("typescript");
} catch {
  console.error(
    `Could not load "typescript" from ${appRoot}. Install it as a dev dependency or run from the app root.`,
  );
  process.exit(1);
}

const SKIP = new Set([
  "node_modules",
  ".git",
  ".expo",
  "dist",
  "build",
  ".next",
  "coverage",
  "web-build",
]);
const SOURCE = /\.(tsx|jsx|ts|js|mjs|cjs)$/;
const files = [],
  cssFiles = [],
  snapFiles = [];
// Skip ios/ and android/ only when they hold a native project, so source folders with those names are scanned
const NATIVE_PROJECT =
  /^(Podfile|build\.gradle(\.kts)?|settings\.gradle(\.kts)?|gradlew|.*\.xcodeproj|.*\.xcworkspace)$/;
const isNativeProject = (p) =>
  fs.readdirSync(p).some((n) => NATIVE_PROJECT.test(n));
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (
      e.isDirectory() &&
      (e.name === "ios" || e.name === "android") &&
      isNativeProject(p)
    )
      continue;
    if (e.isDirectory()) walk(p);
    else if (SOURCE.test(e.name) && !/\.d\.ts$/.test(e.name)) files.push(p);
    else if (/\.(css|scss)$/.test(e.name)) cssFiles.push(p);
    else if (/\.snap$/.test(e.name)) snapFiles.push(p);
  }
}
for (const r of roots) walk(path.resolve(r));
const cssText = cssFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");

// @source directories outside the scanned roots hold classes this scan would miss
const scannedRoots = roots.map((r) => path.resolve(r));
const unscannedSources = [];
for (const f of cssFiles) {
  const css = fs.readFileSync(f, "utf8");
  for (const m of css.matchAll(/@source\s+(?:not\s+)?["']([^"']+)["']/g)) {
    if (/^\s*@source\s+not/.test(m[0])) continue;
    const dir = path.resolve(path.dirname(f), m[1].replace(/\/\*\*.*$/, ""));
    if (dir.includes(`${path.sep}node_modules${path.sep}`)) continue;
    if (!scannedRoots.some((r) => dir === r || dir.startsWith(r + path.sep)))
      unscannedSources.push({ css: path.relative(appRoot, f), dir });
  }
}
const textSizeWeight = /--text-[\w-]+--font-weight\s*:/.test(cssText);
const textSizeTracking = /--text-[\w-]+--letter-spacing\s*:/.test(cssText);

// ---- class classification ------------------------------------------------
const SIZE = "(2xs|xs|sm|md|lg|xl|2xl|3xl)";
const ARB_LEN = /^\[(?:length:)?[-\d.]+(px|rem|em|%)?\]$|^\((?:length:)/;
const STYLE = /^(solid|dashed|dotted|double|hidden|none)$/;
const TEXT_SIZE = /^text-(xs|sm|base|lg|xl|[2-9]xl)(\/.+)?$/;
// Split a class into its variants and utility, ignoring colons inside [...] and (...),
// so `border-x-[color:var(--c)]` and `[--x:red]` keep their utility whole.
function splitClass(c) {
  const parts = [];
  let depth = 0,
    start = 0;
  for (let i = 0; i < c.length; i++) {
    const ch = c[i];
    if (ch === "[" || ch === "(") depth++;
    else if (ch === "]" || ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) {
      parts.push(c.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(c.slice(start));
  return parts;
}
const utilityOf = (c) => splitClass(c).pop();
const strip = (c) => utilityOf(c).replace(/^!|!$/g, "").replace(/^-/, "");
const rest = (c, p) => c.slice(p.length);
const ARB_SHADOW = /^\[.*(_|px|rem).*\]$/;
const shadowReader = (c) =>
  c === "shadow" ||
  new RegExp(`^shadow-(${SIZE.slice(1, -1)}|none)$`).test(c) ||
  (c.startsWith("shadow-") && ARB_SHADOW.test(rest(c, "shadow-")));
const insetShadowReader = (c) =>
  /^inset-shadow-(2xs|xs|sm|none)$/.test(c) ||
  (c.startsWith("inset-shadow-") && ARB_SHADOW.test(rest(c, "inset-shadow-")));
const ringReader = (c) =>
  c === "ring" ||
  /^ring-\d+$/.test(c) ||
  (/^ring-/.test(c) && ARB_LEN.test(rest(c, "ring-")));
const insetRingReader = (c) =>
  c === "inset-ring" ||
  /^inset-ring-\d+$/.test(c) ||
  (/^inset-ring-/.test(c) && ARB_LEN.test(rest(c, "inset-ring-")));
const dropReader = (c) =>
  c === "drop-shadow" ||
  new RegExp(`^drop-shadow-(${SIZE.slice(1, -1)}|none)$`).test(c) ||
  (c.startsWith("drop-shadow-") && ARB_SHADOW.test(rest(c, "drop-shadow-")));
const textShadowReader = (c) =>
  /^text-shadow-(2xs|xs|sm|md|lg|none)$/.test(c) ||
  (c.startsWith("text-shadow-") && ARB_SHADOW.test(rest(c, "text-shadow-")));
const borderWidth = (c) =>
  /^border(-[xytrblse])?(-\d+)?$/.test(c) ||
  /^border(-[xytrblse])?-\[.*\d.*\]$/.test(c);
const outlineWidth = (c) =>
  /^outline(-\d+)?$/.test(c) || /^outline-\[.*\d.*\]$/.test(c);
const gradientShape = (c) =>
  /^bg-(linear|radial|conic)(-|$)/.test(c) || /^bg-gradient-to-/.test(c);
const gradientStop = (c) => /^(from|via|to)-/.test(c);
const transformAxis = (c) =>
  /^(translate|scale|rotate|skew)-(x|y|z)-/.test(c) ||
  /^(translate|skew)-(?!x-|y-|z-)/.test(c) ||
  /^scale-(?!x-|y-|z-)\d/.test(c) ||
  c === "scale-3d" ||
  c === "translate-3d";
// translate-* share --tw-translate-*, scale-* share --tw-scale-*, rotate-x/y/z and skew share `transform`.
const tfFamily = (c) =>
  /^translate-/.test(c)
    ? "translate"
    : /^scale-/.test(c)
      ? "scale"
      : "transform";
const filterUtil = (c) =>
  /^(blur|brightness|contrast|grayscale|hue-rotate|invert|saturate|sepia)(-|$)/.test(
    c,
  ) || dropReader(c);
const boxShadowUtil = (c) =>
  shadowReader(c) ||
  insetShadowReader(c) ||
  ringReader(c) ||
  insetRingReader(c);

// Transform order (#576). Tailwind 4 writes translate-* to `translate`, rotate-<n> to `rotate`,
// scale-* to `scale`, and skew-*, rotate-x/y/z-*, transform-[...] to `transform`. Browsers apply
// translate, rotate, scale, transform; earlier react-native-css applied transform, translate, scale, rotate.
const transformProp = (c) =>
  /^skew-/.test(c) || /^rotate-[xyz]-/.test(c) || /^transform-[[(]/.test(c);
const translateProp = (c) => /^translate-/.test(c);
const rotateProp = (c) => /^rotate-(?![xyz]-)/.test(c);
const scaleProp = (c) => /^scale-/.test(c);
const axisScale = (c) => /^scale-[xyz]-/.test(c);

// Cascade order (#432). Variants that are not themselves placeholder:/selection:.
const variantsOf = (c) => splitClass(c.replace(/^!/, "")).slice(0, -1);
const isImportant = (c) => /^!|!$/.test(utilityOf(c)) || c.startsWith("!");
const family = (u) => u.replace(/^-/, "").split("-")[0];
const TEXT_INPUT = /(^|\.)(TextInput|\w*Input)$/;

// Modifier-only rules: a class that sets a non-inheriting variable but does nothing
// unless a utility on the SAME element reads it. Before rc.2 native leaked it to descendants.
const MODIFIER_RULES = [
  {
    id: "shadow-color",
    test: (c) => /^shadow-/.test(c) && !shadowReader(c),
    needs: shadowReader,
    fix: "put the color on the element that has `shadow`/`shadow-<size>`",
  },
  {
    id: "inset-shadow-color",
    test: (c) => /^inset-shadow-/.test(c) && !insetShadowReader(c),
    needs: insetShadowReader,
    fix: "put the color on the element that has `inset-shadow-<size>`",
  },
  {
    id: "ring-modifier",
    test: (c) => (/^ring-/.test(c) && !ringReader(c)) || c === "ring-inset",
    needs: ringReader,
    fix: "put ring color/offset/inset on the element that has `ring`/`ring-<n>`",
  },
  {
    id: "inset-ring-color",
    test: (c) => /^inset-ring-/.test(c) && !insetRingReader(c),
    needs: insetRingReader,
    fix: "put the color on the element that has `inset-ring`/`inset-ring-<n>`",
  },
  {
    id: "drop-shadow-color",
    test: (c) => /^drop-shadow-/.test(c) && !dropReader(c),
    needs: dropReader,
    fix: "put the color on the element that has `drop-shadow-<size>`",
  },
  {
    id: "text-shadow-color",
    test: (c) => /^text-shadow-/.test(c) && !textShadowReader(c),
    needs: textShadowReader,
    fix: "put the color on the Text that has `text-shadow-<size>`",
  },
  {
    id: "border-style",
    test: (c) => /^border-/.test(c) && STYLE.test(rest(c, "border-")),
    needs: borderWidth,
    fix: "put `border-<style>` on the element that has `border`/`border-<n>`/`border-<side>`",
  },
  {
    id: "outline-style",
    test: (c) => /^outline-/.test(c) && STYLE.test(rest(c, "outline-")),
    needs: outlineWidth,
    fix: "put `outline-<style>` on the element that has `outline`/`outline-<n>`",
  },
  {
    id: "gradient-stops-without-shape",
    test: gradientStop,
    needs: gradientShape,
    fix: "put `from-*`/`via-*`/`to-*` on the element that has `bg-linear-*`/`bg-radial`/`bg-conic`",
  },
  {
    id: "gradient-shape-without-stops",
    test: gradientShape,
    needs: gradientStop,
    fix: "give the element its own `from-*`/`to-*` stops; it no longer picks up an ancestor's",
  },
];

// Ancestor -> descendant rules: both elements are valid alone, but before rc.2 native
// combined the ancestor's values into the descendant's style.
const NEST_RULES = [
  {
    id: "transform-axes",
    anc: transformAxis,
    desc: transformAxis,
    pair: (a, d) => tfFamily(a) === tfFamily(d),
    note: "descendant also received the ancestor's other transform axes (e.g. a parent `-translate-x-1/2` shifted a child that only has `translate-y-*`)",
  },
  {
    id: "filters",
    anc: (c) => filterUtil(c) || /^drop-shadow-/.test(c),
    desc: filterUtil,
    note: "descendant also received the ancestor's filter functions",
  },
  {
    id: "box-shadow-layers",
    anc: (c) =>
      boxShadowUtil(c) || /^(shadow|inset-shadow|ring|inset-ring)-/.test(c),
    desc: boxShadowUtil,
    note: "descendant also painted the ancestor's shadow/ring layers or colors",
  },
  {
    id: "gradient",
    anc: (c) => gradientStop(c) || gradientShape(c),
    desc: (c) => gradientShape(c) || gradientStop(c),
    note: "descendant gradient also used the ancestor's stops/positions",
  },
  {
    id: "line-height",
    anc: (c) => /^leading-/.test(c),
    desc: (c) => TEXT_SIZE.test(c),
    descOk: (cs) =>
      cs.some((c) => /^leading-/.test(c) || /^text-[^/]+\/./.test(c)),
    note: "descendant `text-<size>` took the ancestor's `leading-*` instead of its own default line height",
  },
  {
    id: "transition-timing",
    anc: (c) => /^(duration|ease)-/.test(c),
    desc: (c) => /^transition(-|$)/.test(c),
    descOk: (cs) => cs.some((c) => /^(duration|ease)-/.test(c)),
    note: "descendant `transition*` may have used the ancestor's `duration-*`/`ease-*` (not verified on device; transitions are not visible in style snapshots)",
  },
  ...(textSizeWeight
    ? [
        {
          id: "font-weight-via-text-size",
          anc: (c) =>
            /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(
              c,
            ),
          desc: (c) => TEXT_SIZE.test(c),
          descOk: (cs) =>
            cs.some((c) =>
              /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(
                c,
              ),
            ),
          note: "your @theme gives text sizes a font weight; the descendant's `text-<size>` took the ancestor's `font-*` weight instead",
        },
      ]
    : []),
  ...(textSizeTracking
    ? [
        {
          id: "tracking-via-text-size",
          anc: (c) => /^tracking-/.test(c),
          desc: (c) => TEXT_SIZE.test(c),
          descOk: (cs) => cs.some((c) => /^tracking-/.test(c)),
          note: "your @theme gives text sizes letter spacing; the descendant's `text-<size>` took the ancestor's `tracking-*` instead",
        },
      ]
    : []),
  {
    id: "border-outline-style",
    anc: (c) =>
      /^(border|outline)-/.test(c) &&
      STYLE.test(c.replace(/^(border|outline)-/, "")),
    desc: (c) => borderWidth(c) || outlineWidth(c),
    note: "descendant border/outline took the ancestor's style (dashed/dotted/none)",
  },
];

// ---- AST walk -------------------------------------------------------------
const CLASS_ATTR = /(^|[a-z])ClassName$|^className$/;
const HELPERS = new Set([
  "cn",
  "clsx",
  "cx",
  "classNames",
  "twMerge",
  "twJoin",
  "cva",
  "tv",
]);
function collectStrings(node, out = []) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    out.push(node.text);
  else if (ts.isTemplateExpression(node)) {
    out.push(node.head.text);
    node.templateSpans.forEach((s) => {
      collectStrings(s.expression, out);
      out.push(s.literal.text);
    });
    return out;
  }
  // forEachChild stops at the first truthy return, so the callback must return nothing
  ts.forEachChild(node, (c) => {
    collectStrings(c, out);
  });
  return out;
}
// web:-only classes never reach native, and web rendering is unchanged
const tokens = (strings) =>
  strings
    .join(" ")
    .split(/\s+/)
    .filter((c) => c && !variantsOf(c).includes("web"));
const findings = [];
const rel = (f) => path.relative(appRoot, f);

for (const file of files) {
  // Platform files: .web never runs on native; .ios never runs on Android
  if (/\.web\.[cm]?[jt]sx?$/.test(file)) continue;
  const iosOnlyFile = /\.ios\.[cm]?[jt]sx?$/.test(file);
  const text = fs.readFileSync(file, "utf8");
  if (!/className|ClassName|cva\(|tv\(/.test(text)) continue;
  const kind =
    /\.(tsx|jsx)$/.test(file) || /<\w/.test(text)
      ? ts.ScriptKind.TSX
      : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind,
  );
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;

  const report = (n, f) =>
    findings.push({ file: rel(file), line: line(n), ...f });

  function elementInfo(node) {
    const opening = ts.isJsxElement(node) ? node.openingElement : node;
    const tag = opening.tagName.getText(sf);
    const raw = [];
    for (const a of opening.attributes.properties) {
      if (
        ts.isJsxAttribute(a) &&
        a.initializer &&
        CLASS_ATTR.test(a.name.getText(sf))
      )
        raw.push(...tokens(collectStrings(a.initializer)));
    }
    return { tag, raw, classes: raw.map(strip), node: opening };
  }
  function checkModifiers(info, where) {
    // #576: transform order on one element
    const tHits = info.raw.filter((c, i) => transformProp(info.classes[i]));
    const others = info.raw.filter(
      (c, i) =>
        translateProp(info.classes[i]) ||
        rotateProp(info.classes[i]) ||
        scaleProp(info.classes[i]),
    );
    if (tHits.length && others.length) {
      const fromV4 =
        info.classes.some((c) => /^skew-/.test(c)) &&
        info.classes.some(axisScale);
      report(info.node, {
        kind: "transform-order",
        rule: "transform-with-longhand",
        where,
        tag: info.tag,
        classes: [...others, ...tHits],
        fromV4,
        note: "skew/rotate-x/y/z/transform-[...] now apply after translate/rotate/scale instead of before",
      });
    }
    const rHits = info.raw.filter((c, i) => rotateProp(info.classes[i]));
    const sHits = info.raw.filter((c, i) => axisScale(info.classes[i]));
    if (rHits.length && sHits.length)
      report(info.node, {
        kind: "transform-order",
        rule: "rotate-with-axis-scale",
        where,
        tag: info.tag,
        classes: [...rHits, ...sHits],
        fromV4: false,
        note: "now rotates, then scales along the element's own axes (was scale, then rotate)",
      });
    // #432: <variant:x> ... <placeholder:|selection: without !> ... <base x>
    // An !important class on either end already ranked correctly, so it is skipped.
    for (let i = 0; i < info.raw.length; i++) {
      const vs = variantsOf(info.raw[i]);
      if (
        !vs.length ||
        isImportant(info.raw[i]) ||
        vs.some((v) => v === "placeholder" || v === "selection")
      )
        continue;
      const fam = family(info.classes[i]);
      const j = info.raw.findIndex(
        (c, k) =>
          k > i &&
          !isImportant(c) &&
          variantsOf(c).some((v) => v === "placeholder" || v === "selection"),
      );
      if (j < 0) continue;
      const k = info.raw.findIndex(
        (c, n) =>
          n > j &&
          !variantsOf(c).length &&
          !isImportant(c) &&
          family(info.classes[n]) === fam,
      );
      if (k < 0) continue;
      report(info.node, {
        kind: "cascade-order",
        rule: "variant-before-placeholder-before-base",
        where,
        tag: info.tag,
        classes: [info.raw[i], info.raw[j], info.raw[k]],
        note: `\`${info.raw[i]}\` used to lose to \`${info.raw[k]}\`; it now applies when its condition matches`,
      });
    }
    // #580: py-*/px-* on an Android TextInput. Skipped in .ios files and for ios:-only classes,
    // which never reach Android.
    if (info.tag && TEXT_INPUT.test(info.tag) && !iosOnlyFile) {
      const onAndroid = (c) => !variantsOf(c).includes("ios");
      const pad = info.raw.filter(
        (c, i) => onAndroid(c) && /^p[xy]-/.test(info.classes[i]),
      );
      if (pad.length)
        report(info.node, {
          kind: "textinput-padding",
          rule: "padding-axis-on-input",
          where,
          tag: info.tag,
          classes: pad,
          note: "on Android this padding now replaces the EditText theme padding (about 21dp across top and bottom), so the input changes size",
        });
      // pt-N pb-N (or pl-N pr-N) with the same value and variants: likely written in place of py-N/px-N
      // A className can hold several strings (cn(..., cond && "pt-5 pb-2")), so keep every value per side
      const sides = new Map();
      info.raw.forEach((c) => {
        if (!onAndroid(c)) return;
        const m = /^p([tblr])-(.+)$/.exec(strip(c));
        if (!m) return;
        const key = `${variantsOf(c).join(":")}|${m[1]}`;
        if (!sides.has(key)) sides.set(key, []);
        sides.get(key).push([c, m[2]]);
      });
      for (const [a, b, axis] of [
        ["t", "b", "py"],
        ["l", "r", "px"],
      ]) {
        for (const [key, list] of sides) {
          if (!key.endsWith(`|${a}`)) continue;
          for (const [c, v] of list) {
            const other = (sides.get(key.slice(0, -1) + b) ?? []).find(
              ([, w]) => w === v,
            );
            if (other)
              report(info.node, {
                kind: "textinput-padding",
                rule: "padding-pair-on-input",
                where,
                tag: info.tag,
                classes: [c, other[0]],
                note: `possibly a workaround for the old Android bug; \`${axis}-${v}\` now works and pads the same edges`,
              });
          }
        }
      }
    }
    for (const r of MODIFIER_RULES) {
      const hits = info.raw.filter((c, i) => r.test(info.classes[i]));
      if (hits.length && !info.classes.some(r.needs))
        report(info.node, {
          kind: "modifier-only",
          rule: r.id,
          where,
          tag: info.tag,
          classes: hits,
          fix: r.fix,
        });
    }
    if (info.tag && !/Text/.test(info.tag)) {
      const lead = info.raw.filter((c, i) => /^leading-/.test(info.classes[i]));
      if (lead.length)
        report(info.node, {
          kind: "modifier-only",
          rule: "leading-on-container",
          where,
          tag: info.tag,
          classes: lead,
          fix: "move `leading-*` onto each Text with `text-<size>` (or use `text-sm/6` style shorthand)",
        });
    }
  }
  function visit(node, ancestors, inAttr = false) {
    if (ts.isJsxAttribute(node) && CLASS_ATTR.test(node.name.getText(sf))) {
      ts.forEachChild(node, (c) => visit(c, ancestors, true));
      return;
    }
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const info = elementInfo(node);
      checkModifiers(info, "jsx");
      for (const r of NEST_RULES) {
        const descIdx = info.classes
          .map((c, i) => i)
          .filter((i) => r.desc(info.classes[i]));
        if (!descIdx.length || (r.descOk && r.descOk(info.classes))) continue;
        for (const anc of ancestors) {
          const ancIdx = anc.classes
            .map((c, i) => i)
            .filter(
              (i) =>
                r.anc(anc.classes[i]) &&
                (!r.pair ||
                  descIdx.some((d) => r.pair(anc.classes[i], info.classes[d]))),
            );
          const ancHits = ancIdx.map((i) => anc.raw[i]);
          const descHits = descIdx
            .filter(
              (d) =>
                !r.pair ||
                ancIdx.some((i) => r.pair(anc.classes[i], info.classes[d])),
            )
            .map((d) => info.raw[d]);
          if (ancHits.length) {
            report(info.node, {
              kind: "nested",
              rule: r.id,
              tag: info.tag,
              classes: descHits,
              ancestor: {
                tag: anc.tag,
                line: line(anc.node),
                classes: ancHits,
              },
              note: r.note,
            });
            break;
          }
        }
      }
      const next = info.raw.length ? [info, ...ancestors] : ancestors;
      ts.forEachChild(node, (c) => visit(c, next, false));
      return;
    }
    if (
      !inAttr &&
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      HELPERS.has(node.expression.text)
    ) {
      const helper = node.expression.text;
      if (helper === "cva" || helper === "tv") {
        // Each variant string is checked together with the base classes (first argument).
        const [baseArg, ...others] = node.arguments;
        const base = baseArg ? tokens(collectStrings(baseArg)) : [];
        if (base.length)
          checkModifiers(
            { tag: "", raw: base, classes: base.map(strip), node: baseArg },
            helper + "() base",
          );
        const variantStrings = [];
        others.forEach((o) =>
          (function gather(n) {
            if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
              variantStrings.push(n);
            ts.forEachChild(n, gather);
          })(o),
        );
        for (const v of variantStrings) {
          const own = tokens([v.text]);
          const all = [...base, ...own];
          const before = findings.length;
          checkModifiers(
            { tag: "", raw: all, classes: all.map(strip), node: v },
            helper + "() variant",
          );
          // keep only hits that come from the variant string itself
          for (const f of findings.splice(before)) {
            f.classes = f.classes.filter((c) => own.includes(c));
            if (f.classes.length) findings.push(f);
          }
        }
      } else {
        const raw = tokens(collectStrings(node));
        if (raw.length)
          checkModifiers(
            { tag: "", raw, classes: raw.map(strip), node },
            helper + "()",
          );
      }
    }
    ts.forEachChild(node, (c) => visit(c, ancestors, inAttr));
  }
  visit(sf, []);
}

// #580: code, tests and snapshots that read the old style keys
const paddingKeyReads = [];
for (const f of [...files, ...snapFiles]) {
  const lines = fs.readFileSync(f, "utf8").split("\n");
  lines.forEach((l, i) => {
    if (/\bpadding(Block|Inline)\b(?!Start|End)/.test(l))
      paddingKeyReads.push({
        file: rel(f),
        line: i + 1,
        text: l.trim().slice(0, 160),
      });
  });
}
for (const f of cssFiles) {
  const lines = fs.readFileSync(f, "utf8").split("\n");
  lines.forEach((l, i) => {
    if (/\bpadding-(block|inline)\s*:\s*[^\s;]+\s*(;|$|!)/.test(l))
      paddingKeyReads.push({
        file: rel(f),
        line: i + 1,
        text: l.trim().slice(0, 160),
      });
  });
}

// De-duplicate helper-call findings already reported through a JSX attribute.
const seen = new Set();
const unique = findings.filter((f) => {
  const k = `${f.file}:${f.line}:${f.rule}:${f.classes.join(",")}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

// Custom @property rules in the app's own CSS
const customProps = [];
for (const f of cssFiles) {
  const css = fs.readFileSync(f, "utf8");
  for (const m of css.matchAll(/@property\s+(--[\w-]+)\s*\{([^}]*)\}/g)) {
    if (/inherits\s*:\s*false/.test(m[2]))
      customProps.push({
        file: rel(f),
        line: css.slice(0, m.index).split("\n").length,
        name: m[1],
        body: m[2].trim().replace(/\s+/g, " "),
      });
  }
}

const result = {
  appRoot,
  scannedFiles: files.length,
  unscannedSources,
  themeTextSizeReads: {
    fontWeight: textSizeWeight,
    letterSpacing: textSizeTracking,
  },
  findings: unique,
  customNonInheritingProperties: customProps,
  paddingKeyReads,
};
if (asJson) {
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}
console.log(`Scanned ${files.length} source files under ${roots.join(", ")}`);
for (const s of unscannedSources)
  console.log(
    `WARNING: ${s.css} has @source ${s.dir}, which was not scanned. Re-run with it as an extra directory.`,
  );
const groups = {
  "modifier-only":
    "Classes that only worked through inheritance (likely need a change)",
  nested:
    "Nested pairs whose native rendering changes (review; usually the new rendering is correct)",
  "transform-order":
    "Transforms on one element that now apply in browser order (review on device)",
  "cascade-order":
    "Variant classes that were ignored and now apply (review; remove the variant if it was never meant to apply)",
  "textinput-padding":
    "py-*/px-* on an input; Android size changes (review on Android)",
};
for (const [k, title] of Object.entries(groups)) {
  const list = unique.filter((f) => f.kind === k);
  console.log(`\n## ${title}: ${list.length}`);
  for (const f of list) {
    console.log(
      `- ${f.file}:${f.line} <${f.tag || f.where}> [${f.rule}] ${f.classes.join(" ")}`,
    );
    if (f.fromV4)
      console.log("    also differs from Nativewind v4 (skew + scale-x/y)");
    if (!f.ancestor && f.note) console.log(`    ${f.note}`);
    if (f.ancestor)
      console.log(
        `    inside <${f.ancestor.tag}> line ${f.ancestor.line}: ${f.ancestor.classes.join(" ")} — ${f.note}`,
      );
    if (f.fix) console.log(`    fix: ${f.fix}`);
  }
}
console.log(
  `\n## Custom @property rules with inherits: false: ${customProps.length}`,
);
for (const p of customProps)
  console.log(`- ${p.file}:${p.line} ${p.name} { ${p.body} }`);
console.log(
  `\n## paddingBlock/paddingInline reads (now paddingVertical/paddingHorizontal): ${paddingKeyReads.length}`,
);
for (const p of paddingKeyReads) console.log(`- ${p.file}:${p.line} ${p.text}`);
console.log(
  "\nStatic scan only: classes passed through props to other components, built dynamically, or set in other files are not followed. Review each finding in context.",
);
