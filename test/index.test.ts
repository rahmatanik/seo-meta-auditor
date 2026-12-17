import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "../src/index.ts";
import { scan } from "../src/html.ts";

const good = `<!doctype html><html lang="en"><head>
<title>Custom WordPress Plugin Development | Example Studio</title>
<meta name="description" content="We build fast, secure custom WordPress and WooCommerce plugins, integrations and automations for growing businesses.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://example.com/plugins/">
<meta property="og:title" content="Plugins"><meta property="og:description" content="x"><meta property="og:image" content="/og.png">
<script>const s = "<h1>not real</h1>";</script>
</head><body><h1>Plugins</h1><h2>Why us</h2><img src="a.png" alt=""><!-- <img src="b.png"> --></body></html>`;

test("clean page scores 100", () => {
  const r = audit(good);
  assert.deepEqual(r.issues, []);
  assert.equal(r.score, 100);
});

test("finds problems", () => {
  const bad = `<html><head><title>Home</title><meta name="robots" content="noindex,follow"></head>
  <body><h1>A</h1><h1>B</h1><h4>deep</h4><img src="x.png"><img src='y.png' alt="y"></body></html>`;
  const ids = audit(bad).issues.map((i) => i.id);
  for (const id of ["title-short", "description-missing", "h1-multiple", "heading-skip", "canonical-missing", "noindex", "lang-missing", "viewport-missing", "img-alt-missing"]) {
    assert.ok(ids.includes(id), id);
  }
  assert.equal(audit(bad).score, 100 - 15 * 2 - 5 * 6);
});

test("scanner parses quoted and unquoted attributes", () => {
  const { tags } = scan(`<meta property=og:image content='/a b.png'><img data-x="1" alt>`);
  assert.deepEqual(tags[0].attrs, { property: "og:image", content: "/a b.png" });
  assert.equal(tags[1].attrs.alt, "");
});
