import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const rootDir = process.cwd();

function transpileCjs(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  return outputText;
}

function loadTsModule(filePath, customRequire = require) {
  const outputText = transpileCjs(filePath);
  const mod = { exports: {} };
  const fn = new Function("exports", "require", "module", outputText);
  fn(mod.exports, customRequire, mod);
  return mod.exports;
}

function loadComponent(filePath) {
  const outputText = transpileCjs(filePath);
  const mod = { exports: {} };

  const localRequire = (specifier) => {
    if (specifier === "next/link") {
      return {
        __esModule: true,
        default: ({ href, children, ...rest }) =>
          React.createElement("a", { href, ...rest }, children),
      };
    }
    if (specifier === "next/image") {
      return {
        __esModule: true,
        default: ({ alt, src, ...rest }) =>
          React.createElement("img", { alt: alt ?? "", src, ...rest }),
      };
    }
    if (specifier === "next/dynamic") {
      return {
        __esModule: true,
        default: () =>
          function DynamicMapStub() {
            return React.createElement("div", { "data-testid": "leaflet-map-stub" }, "Map");
          },
      };
    }
    if (specifier.startsWith("@/")) {
      const rel = specifier.slice(2);
      const tsPath = path.join(rootDir, "src", `${rel}.ts`);
      if (fs.existsSync(tsPath)) return loadTsModule(tsPath, localRequire);
      const tsxPath = path.join(rootDir, "src", `${rel}.tsx`);
      if (fs.existsSync(tsxPath)) return loadComponent(tsxPath);
    }
    return require(specifier);
  };

  const fn = new Function("exports", "require", "module", outputText);
  fn(mod.exports, localRequire, mod);
  return mod.exports.default;
}

const googleVerifyPath = path.join(rootDir, "public/google41d246e98420bdc6.html");
const servicesPath = path.join(rootDir, "src/components/ServicesSection.tsx");
const locationPath = path.join(rootDir, "src/components/LocationMap.tsx");
const batterySearchPath = path.join(rootDir, "src/components/BatterySearch.tsx");
const orderSummaryPath = path.join(rootDir, "src/components/OrderSummary.tsx");
const globalsCssPath = path.join(rootDir, "src/app/globals.css");

test("Task 1: public/google41d246e98420bdc6.html exists with exact Google Search Console verification string", () => {
  assert.equal(fs.existsSync(googleVerifyPath), true, "Verification HTML file must exist in public/");
  const content = fs.readFileSync(googleVerifyPath, "utf8").trim();
  assert.equal(content, "google-site-verification: google41d246e98420bdc6.html");
});

test("Task 2: ServicesSection renders single h1, flat service-facts strip, 4 accented action cards, and zero WA/nested-box clutter", () => {
  const ServicesSection = loadComponent(servicesPath);
  const html = renderToStaticMarkup(React.createElement(ServicesSection));

  assert.match(html, /<h1[^>]*id="services-title"[^>]*>Layanan Aki Nafis Jaya Accu<\/h1>/);
  assert.doesNotMatch(html, /class="service-overview/);
  assert.doesNotMatch(html, /glass-card/);
  assert.doesNotMatch(html, /wa\.me/);

  assert.match(html, /<ul[^>]*class="service-facts"/);
  const factItems = html.match(/<li\b/g) ?? [];
  assert.equal(factItems.length, 3);
  assert.match(html, /06\.00-21\.00/);
  assert.match(html, /Surabaya, Sidoarjo, dan sekitarnya/);
  assert.match(html, /Cek &amp; pasang di toko/i);

  assert.equal((html.match(/<article[^>]*class="service-card /g) ?? []).length, 4);
  assert.equal((html.match(/class="service-badge"/g) ?? []).length, 4);
  assert.equal((html.match(/class="service-cta"/g) ?? []).length, 4);
  assert.match(html, /href="\/home\/pesan-aki"/);
  assert.match(html, /href="\/\?tab=setrum"/);
  assert.match(html, /href="\/\?tab=perlengkapan"/);
});

test("Task 3: LocationMap renders single h1, open status pill, coordinates copy button with live region, and Google Maps CTA without WA spam", () => {
  const LocationMap = loadComponent(locationPath);
  const html = renderToStaticMarkup(React.createElement(LocationMap));

  assert.match(html, /<h1[^>]*id="location-title"[^>]*>Lokasi Nafis Jaya Accu<\/h1>/);
  assert.match(html, /class="location-status"[\s\S]*status-live-dot[\s\S]*06\.00-21\.00/);
  assert.match(html, /7°24&#x27;35\.7&quot;S 112°36&#x27;43\.8&quot;E/);
  assert.match(html, /<button[^>]*type="button"[^>]*class="location-copy-btn"[^>]*>[\s\S]*Salin Koordinat/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /maps\.app\.goo\.gl\/E94fTsWyBTr7psELA/);
  assert.match(html, /href="\/home\/layanan"/);
  assert.doesNotMatch(html, /wa\.me/);

  const source = fs.readFileSync(locationPath, "utf8");
  assert.match(source, /navigator\.clipboard/);
  assert.match(source, /clearTimeout/);
});

test("Task 4: globals.css harmonizes mobile-first services/location grids, dark Leaflet map, readable hero-lead, and reduced-motion", () => {
  const css = fs.readFileSync(globalsCssPath, "utf8");

  assert.doesNotMatch(css, /\.service-overview/);
  assert.match(css, /\.catalog-head\s+h1/);
  assert.match(css, /\.section-heading\s+h1/);
  assert.match(css, /\.service-facts\s*\{/);
  assert.match(css, /\.services-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /@media\s*\(max-width:\s*640px\)[\s\S]*\.services-grid\s*\{[^}]*grid-template-columns:\s*1fr;/);
  assert.match(css, /\.service-card\s*\{[^}]*grid-template-rows:\s*subgrid;/s);
  assert.match(css, /\.service-card\s*\{[^}]*min-width:\s*0;/s);

  assert.match(css, /\.map-shell\s+\.leaflet-tile-pane\s*\{[^}]*filter:\s*invert\(100%\)/s);
  assert.match(css, /\.map-shell\s+\.leaflet-control-zoom/);
  assert.match(css, /\.map-shell\s+\.leaflet-popup-content-wrapper/);
  assert.match(css, /\.location-actions\s+\.btn\s*\{[^}]*min-block-size:/s);
  assert.doesNotMatch(css, /\.location-actions\s+\.btn\s*\{[^}]*\bheight:/s);
  assert.match(css, /\.location-copy-btn\s*\{[^}]*min-block-size:/s);

  const mq1024 = css.match(/@media\s*\(max-width:\s*1024px\)\s*\{[\s\S]*?\n\}\s*\n\s*@media\s*\(max-width:\s*768px\)/)?.[0] ?? "";
  assert.doesNotMatch(mq1024, /\.hero-lead\s*\{[^}]*font-size:\s*0\.75rem;/s);

  const reducedMotionBlock = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*\}\s*$/)?.[0] ?? "";
  assert.match(reducedMotionBlock, /\.marker-pulse/);
  assert.match(reducedMotionBlock, /\.service-card/);
  assert.match(reducedMotionBlock, /\.battery-card/);
});

test("Final Review Fixes: .map-shell isolates stacking context, mobile .hero-lead stays 0.875rem, /home/pesan-aki uses h2 (no h1->h3 skip), and reduced-motion disables hover jump", () => {
  const css = fs.readFileSync(globalsCssPath, "utf8");
  assert.match(css, /\.map-shell\s*\{[^}]*isolation:\s*isolate;/s);
  assert.match(css, /\.map-shell\s+\.leaflet-control-zoom\s+a\s*\{[^}]*width:\s*2rem;[^}]*height:\s*2rem;/s);
  assert.match(css, /\.location-secondary-link\s*\{[^}]*min-block-size:\s*2\.25rem;/s);

  const mq768 = css.match(/@media\s*\(max-width:\s*768px\)\s*\{[\s\S]*?\n\}\s*\n\s*@media\s*\(max-width:\s*640px\)/)?.[0] ?? "";
  assert.doesNotMatch(mq768, /\.hero-lead\s*\{[^}]*font-size:\s*0\.8125rem;/s);

  const reducedMotionBlock = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*\}\s*$/)?.[0] ?? "";
  assert.match(reducedMotionBlock, /\.service-card:hover[\s\S]*\.battery-card:hover[\s\S]*transform:\s*none;/);

  const BatterySearch = loadComponent(batterySearchPath);
  const catalogHtml = renderToStaticMarkup(React.createElement(BatterySearch));
  assert.equal((catalogHtml.match(/<h2\b/g) ?? []).length >= 37, true, "Catalog cards and OrderSummary drawer must use h2 directly below h1");
  assert.doesNotMatch(catalogHtml, /<h3\b/);

  const orderSummarySource = fs.readFileSync(orderSummaryPath, "utf8");
  assert.match(orderSummarySource, /<h2 id="order-summary-title">/);

  const locationSource = fs.readFileSync(locationPath, "utf8");
  assert.match(locationSource, /isMountedRef/);
});
