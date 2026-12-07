import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { flavorList, theme } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const hexRe = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;

test("package.json extension manifest and icon are valid", () => {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(pkg.name, theme.id);
  assert.equal(pkg.displayName, theme.name);
  assert.equal(pkg.publisher, theme.org);
  assert.ok(pkg.engines?.vscode);
  assert.ok(Array.isArray(pkg.categories) && pkg.categories.includes("Themes"));
  assert.ok(existsSync(join(root, pkg.icon)), `missing icon at ${pkg.icon}`);
  assert.equal(pkg.contributes.themes.length, flavorList.length);
  for (const entry of pkg.contributes.themes) {
    assert.ok(existsSync(join(root, entry.path)), `missing theme file ${entry.path}`);
  }
});

function assertNoBadValues(node, path = "$") {
  assert.notEqual(node, undefined, `${path} is undefined`);
  assert.notEqual(node, null, `${path} is null`);
  if (typeof node === "number") {
    assert.ok(!Number.isNaN(node), `${path} is NaN`);
  } else if (typeof node === "string") {
    assert.doesNotMatch(node, /^(undefined|null|NaN)$/, `${path} has invalid value: ${node}`);
    assert.doesNotMatch(node, /#(undefined|null|NaN)/, `${path} has invalid colour: ${node}`);
  } else if (Array.isArray(node)) {
    node.forEach((v, i) => assertNoBadValues(v, `${path}[${i}]`));
  } else if (typeof node === "object") {
    for (const [k, v] of Object.entries(node)) assertNoBadValues(v, `${path}.${k}`);
  }
}

for (const f of flavorList) {
  test(`Nebruma ${f.name} theme JSON is valid and follows Nebruma defaults`, () => {
    const file = join(root, "themes", `${theme.id}-${f.id}-color-theme.json`);
    const raw = readFileSync(file, "utf8");

    const data = JSON.parse(raw);
    assertNoBadValues(data);
    assert.equal(data.name, `${theme.name} ${f.name}`);
    assert.equal(data.type, f.appearance);
    assert.equal(data.semanticHighlighting, true);

    assert.ok(Object.keys(data.colors).length > 100);
    for (const [k, v] of Object.entries(data.colors)) {
      assert.equal(typeof v, "string", `colors.${k} must be a string`);
      assert.match(v, hexRe, `colors.${k} invalid hex: ${v}`);
    }

    const ansiKeys = [
      "terminal.ansiBlack", "terminal.ansiRed", "terminal.ansiGreen", "terminal.ansiYellow",
      "terminal.ansiBlue", "terminal.ansiMagenta", "terminal.ansiCyan", "terminal.ansiWhite",
      "terminal.ansiBrightBlack", "terminal.ansiBrightRed", "terminal.ansiBrightGreen", "terminal.ansiBrightYellow",
      "terminal.ansiBrightBlue", "terminal.ansiBrightMagenta", "terminal.ansiBrightCyan", "terminal.ansiBrightWhite",
    ];
    ansiKeys.forEach((key, i) => {
      assert.equal(data.colors[key], f.ansi[i], `${key} must match palette ANSI ${i}`);
    });

    assert.ok(Array.isArray(data.tokenColors) && data.tokenColors.length >= 30);
    for (const rule of data.tokenColors) {
      assert.ok(rule.scope);
      assert.ok(rule.settings);
      if (rule.settings.foreground) {
        assert.match(rule.settings.foreground, hexRe, `invalid tokenColor foreground: ${rule.settings.foreground}`);
      }
    }

    // Nebruma style defaults: comments italic, declaration keywords italic, control flow upright,
    // parameters italic, functions not bold.
    const findRule = (scope) =>
      data.tokenColors.find((r) => (Array.isArray(r.scope) ? r.scope.includes(scope) : r.scope === scope));
    assert.equal(findRule("comment")?.settings.fontStyle, "italic");
    assert.equal(findRule("keyword")?.settings.fontStyle, "italic");
    assert.equal(findRule("keyword.control")?.settings.fontStyle, "");
    assert.equal(findRule("variable.parameter")?.settings.fontStyle, "italic");
    assert.doesNotMatch(findRule("entity.name.function")?.settings.fontStyle ?? "", /bold/);

    assert.equal(data.semanticTokenColors.comment.italic, true);
    assert.equal(data.semanticTokenColors.keyword.italic, true);
    assert.equal(data.semanticTokenColors.parameter.italic, true);
    assert.equal(data.semanticTokenColors.function.bold, false);
    for (const [k, v] of Object.entries(data.semanticTokenColors)) {
      assert.match(v.foreground, hexRe, `semanticTokenColors.${k} invalid hex`);
    }
  });
}
