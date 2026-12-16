#!/usr/bin/env node
// Holt die Speisekarte aus dem neuen FoodGenius-Shop und speichert sie als
// public/data/<standort>/menu.json. Läuft täglich als GitHub-Ablauf
// (.github/workflows/karte.yml), lässt sich aber auch lokal starten:
//
//   node scripts/fetch-menu.mjs            (alle Standorte)
//   node scripts/fetch-menu.mjs sittensen  (nur einer)
//
// Die Datei wird nur ersetzt, wenn die neuen Daten plausibel sind. Sonst
// bleibt der letzte gute Stand liegen und das Script endet mit Fehler.
// Ohne Abhängigkeiten, braucht Node 18 oder neuer.

import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeMenu, menuProblem } from "./menu-normalize.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://functions.foodgenius.ai/v1/onlineshop/";
const shops = JSON.parse(await readFile(join(ROOT, "config", "shops.json"), "utf8"));

// Der Shop wird über seine Adresse (Origin) erkannt, wie im Browser.
async function api(shop, path, { method = "GET", token } = {}) {
  const headers = {
    Origin: shop,
    Referer: shop + "/",
    Accept: "application/json",
    "User-Agent": "pizza-flitza-monitor (github.com/Baseline351/pizza-flitza-monitor)",
  };
  if (token) headers.shopidentification = token;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(API + path, { method, headers, signal: AbortSignal.timeout(20000) });
      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status} ${text.slice(0, 200)}`);
      return JSON.parse(text);
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw new Error(`${path.split("?")[0]}: ${lastError.message}`);
}

async function fetchRaw(shop) {
  const { token } = await api(shop, "getShopIdentificationToken", { method: "POST" });
  if (!token) throw new Error("kein Token erhalten");
  const get = (p) => api(shop, p, { token });
  const [shopData, groups, allergens, diets] = await Promise.all([
    get("getShopData"), get("getArticleGroups"), get("getAllergens"), get("getDiets"),
  ]);
  const ids = groups.map((g) => g.articleGroupsId).join(",");
  const articles = await get(`getArticlesByGroupIds?articleGroupsIds=${encodeURIComponent(ids)}&limit=2000&offset=0`);
  const list = articles.articles || [];
  const pizzaGroup = groups.find((g) => String(g.name).trim().toLowerCase() === "pizza");
  const pizzen = list.filter((a) => pizzaGroup && a.articleGroupsId === pizzaGroup.articleGroupsId);
  const grund = pizzen.find((a) => /grundpizza/i.test(a.name)) || pizzen[0];
  const pizzaDependencies = grund ? await get(`getArticleDependencies?articlesId=${grund.articlesId}`) : [];
  const [offersNew, offersLegacy] = await Promise.all([
    get(`getActiveOffersNew?serverTime=${encodeURIComponent(new Date().toISOString())}`).catch(() => ({ offers: [] })),
    get("getActiveOffers").catch(() => []),
  ]);
  return { shop: shopData, groups, articles, pizzaDependencies, offersNew, offersLegacy, allergens, diets };
}

const withoutTime = (m) => JSON.stringify({ ...m, fetchedAt: null });

async function update(location, { shop }) {
  const file = join(ROOT, "public", "data", location, "menu.json");
  let previous = null;
  try { previous = JSON.parse(await readFile(file, "utf8")); } catch { /* noch keine Datei */ }

  const menu = normalizeMenu(await fetchRaw(shop), location);
  const problem = menuProblem(menu, previous);
  if (problem) throw new Error(`neue Daten abgelehnt (${problem}) – letzter guter Stand bleibt`);
  if (previous && withoutTime(previous) === withoutTime(menu)) return "unverändert";

  await mkdir(dirname(file), { recursive: true });
  await writeFile(file + ".tmp", JSON.stringify(menu, null, 1) + "\n");
  await rename(file + ".tmp", file);
  const pizzen = menu.articles.filter((a) => menu.groups.find((g) => g.id === a.groupId)?.name === "Pizza").length;
  return `gespeichert (${menu.articles.length} Artikel, ${pizzen} Pizzen, ${menu.extras.length} Belag-Kategorien, ${menu.offers.length} Angebote)`;
}

const only = process.argv.slice(2);
let failed = 0;
for (const [location, cfg] of Object.entries(shops)) {
  if (only.length && !only.includes(location)) continue;
  try {
    console.log(`${location}: ${await update(location, cfg)}`);
  } catch (e) {
    failed++;
    console.error(`${location}: FEHLER ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
