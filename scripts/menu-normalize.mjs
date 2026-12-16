// Wandelt die Antworten der FoodGenius-Shop-API in die kompakte menu.json um,
// die der Monitor liest. Keine Abhängigkeiten, läuft in Node und im Browser.
//
// raw = {
//   shop, groups, articles,            // getShopData, getArticleGroups, getArticlesByGroupIds
//   pizzaDependencies,                 // getArticleDependencies der Grundpizza (Beläge nach Kategorie)
//   offersNew, offersLegacy,           // getActiveOffersNew, getActiveOffers
//   allergens, diets                   // getAllergens, getDiets
// }

const names = (list) =>
  (Array.isArray(list) ? list : [])
    .map((x) => (typeof x === "string" ? x : x && (x.name || x.shortName)))
    .filter(Boolean);

const sizePrices = (articleSizes) =>
  (Array.isArray(articleSizes) ? articleSizes : [])
    .filter((s) => s && s.Sizes && s.Sizes.name)
    .map((s) => ({ size: s.Sizes.name, price: s.price === null ? null : Number(s.price) }));

const item = (a) => ({
  id: a.articlesId,
  name: String(a.name || "").trim(),
  prices: sizePrices(a.articleSizes),
  allergens: names(a.allergens),
  diets: names(a.diets),
});

export function normalizeMenu(raw, location) {
  const groups = (Array.isArray(raw.groups) ? raw.groups : [])
    .map((g) => ({ id: g.articleGroupsId, name: String(g.name || "").trim(), orderIndex: g.orderIndex ?? 0 }))
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const articles = (raw.articles && raw.articles.articles ? raw.articles.articles : raw.articles || [])
    .map((a) => ({
      ...item(a),
      groupId: a.articleGroupsId,
      orderIndex: a.orderIndex ?? 0,
      description: String(a.description || "").trim(),
      soldOut: a.soldOut === true,
      ingredients: (a.ingredients || []).map((i) => ({
        id: i.articlesId,
        name: String(i.name || "").trim(),
        prices: sizePrices(i.articleSizes),
        allergens: names(i.allergens),
        diets: names(i.diets),
      })),
    }))
    .sort((a, b) => a.groupId - b.groupId || a.orderIndex - b.orderIndex);

  // Beläge zum Selbst-Zusammenstellen (Soßen, Käse, Fisch & Fleisch, ...)
  const extras = (Array.isArray(raw.pizzaDependencies) ? raw.pizzaDependencies : [])
    .map((d) => ({
      name: String(d.name || (d.dependencyArticleGroup && d.dependencyArticleGroup.name) || "").trim(),
      items: (
        (d.dependencyArticleGroup && d.dependencyArticleGroup.articles) ||
        d.articles ||
        (d.dependencyArticle ? [d.dependencyArticle] : [])
      ).map(item),
    }))
    .filter((d) => d.name && d.items.length);

  const offers = [];
  const seen = new Set();
  const addOffers = (list, source) => {
    (Array.isArray(list) ? list : []).forEach((o) => {
      const id = o && (o.offerId ?? o.offersId);
      if (id == null || seen.has(id)) return;
      seen.add(id);
      const targets = o.OfferTargets || o.OfferArticles || o.offerArticles || [];
      offers.push({
        id,
        source,
        title: String(o.title || "").trim(),
        claim: String(o.onlineShopClaim || o.onlineshopClaim || "").trim(),
        start: o.start ?? null,
        end: o.end ?? null,
        days: o.days ?? null,
        times: o.times ?? null,
        benefitKind: o.benefitKind ?? null,
        benefitValue: o.benefitValue ?? null,
        targets: (Array.isArray(targets) ? targets : []).map((t) => ({
          articleId: t.articleId ?? t.articlesId ?? null,
          articleSizesId: t.articleSizesId ?? t.articleSizeId ?? null,
          articleGroupsId: t.articleGroupsId ?? null,
          weekdays: t.weekdays ?? "",
          type: t.type ?? t.benefitKind ?? null,
          offerPrice: t.offerPrice ?? null,
          discount: t.discount ?? t.benefitValue ?? null,
        })),
      });
    });
  };
  addOffers(raw.offersNew && raw.offersNew.offers, "discountEngine");
  addOffers(raw.offersLegacy, "legacy");

  return {
    version: 1,
    source: "foodgenius",
    location,
    store: (raw.shop && raw.shop.storeName) || "",
    fetchedAt: new Date().toISOString(),
    groups,
    articles,
    extras,
    offers,
    allergens: names(raw.allergens && raw.allergens.allergens ? raw.allergens.allergens : raw.allergens),
    diets: names(raw.diets),
  };
}

// Plausibilitätsprüfung: lieber den letzten guten Stand behalten als eine kaputte Karte zeigen.
export function menuProblem(menu, previous) {
  if (!menu || !Array.isArray(menu.articles)) return "keine Artikel";
  if (menu.groups.length < 4) return `nur ${menu.groups.length} Gruppen`;
  if (menu.articles.length < 40) return `nur ${menu.articles.length} Artikel`;
  const pizzaGroup = menu.groups.find((g) => g.name.toLowerCase() === "pizza");
  if (!pizzaGroup) return "Gruppe Pizza fehlt";
  const pizzen = menu.articles.filter((a) => a.groupId === pizzaGroup.id);
  if (pizzen.length < 10) return `nur ${pizzen.length} Pizzen`;
  const ohnePreis = pizzen.filter((a) => !a.prices.some((p) => p.price > 0));
  if (ohnePreis.length) return `${ohnePreis.length} Pizzen ohne Preis (${ohnePreis.map((a) => a.name).join(", ")})`;
  if (menu.extras.length < 3) return `nur ${menu.extras.length} Belag-Kategorien`;
  if (previous && Array.isArray(previous.articles)) {
    const prevPizza = previous.groups.find((g) => g.name.toLowerCase() === "pizza");
    const prevCount = prevPizza ? previous.articles.filter((a) => a.groupId === prevPizza.id).length : 0;
    if (prevCount && pizzen.length < 0.6 * prevCount) return `Pizzen von ${prevCount} auf ${pizzen.length} gefallen`;
  }
  return null;
}
