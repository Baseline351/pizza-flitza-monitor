import axios from "axios";
import { ref } from "vue";
import { useRoute } from "vue-router";

// Liest die Karte aus public/data/<standort>/menu.json.
// Die Datei kommt aus dem neuen FoodGenius-Shop und wird einmal am Tag von
// scripts/fetch-menu.mjs (GitHub-Ablauf "Karte holen") aktualisiert.
//
// Zurück kommen dieselben Daten wie früher aus der alten Karte, damit
// Screen1–3 unverändert bleiben können:
//   Preise in Cent, Größen-Ids 1 = Mini, 2 = Single, 3 = Jumbo.
// Die alte Version für onlineshop.pizza-flitza.de liegt in getData.alt-shop.js.

// Symbole, die auf der Karte überhaupt vorkommen (für die Legende)
export const usedDietFlags = ref([]);

// Gruppen und Belag-Kategorien im Shop (nach Namen, weil die Ids je Standort anders sind)
const GROUPS = {
  pizza: ["pizza"],
  salat: ["salate", "salat"],
  side_dishes: ["beilagen"],
  dips: ["dips"],
  drinks: ["getränke"],
  baguette: ["baguettes", "baguette"],
};
const EXTRAS = {
  sauce: ["soßen", "saucen"],
  cheese: ["käse"],
  meat_fish: ["fisch & fleisch", "fleisch & fisch", "fleisch"],
  veggies: ["gemüse & obst", "obst & gemüse", "gemüse"],
  plant_based: ["plant based", "pflanzliche alternative"],
};

// Zutaten, die nur die Grundlage sind und auf dem Monitor nicht aufgezählt werden
const BASE_INGREDIENTS = ["teig", "baguettebrot"];

// Allergene aus FoodGenius, die das Fisch-Symbol auslösen
const FISH_ALLERGENS = ["fisch", "krebstiere", "weichtiere"];

const FIXED_SIZES = { mini: 1, single: 2, jumbo: 3 };

const cents = (euro) => Math.round(Number(euro) * 100);
const lower = (s) => String(s || "").trim().toLowerCase();

export async function getData() {
  const route = useRoute();
  const location = route.params.location;

  // ------------------------------------------------------------ Größen
  // Mini/Single/Jumbo behalten ihre alten Ids, alle anderen (Salat, Dip,
  // 0,33 l, ...) bekommen fortlaufende Ids ab 10.
  const sizes = [
    { id: 1, name: "Mini" },
    { id: 2, name: "Single" },
    { id: 3, name: "Jumbo" },
  ];
  const sizeId = (name) => {
    const fixed = FIXED_SIZES[lower(name)];
    if (fixed) return fixed;
    let size = sizes.find((s) => s.name === name);
    if (!size) {
      size = { id: 10 + sizes.length, name };
      sizes.push(size);
    }
    return size.id;
  };

  // Preise im alten Format: [{ sizeId, value (Cent) }], sortiert, jede Größe nur einmal.
  // pizzaOnly: nur Mini/Single/Jumbo (für Beläge, Soßen)
  const toPrices = (prices, pizzaOnly = false) => {
    const out = [];
    (prices || []).forEach((p) => {
      if (p.price === null || p.price === undefined) return;
      const id = sizeId(p.size);
      if (pizzaOnly && id > 3) return;
      if (!out.find((el) => el.sizeId === id)) out.push({ sizeId: id, value: cents(p.price) });
    });
    return out.sort((a, b) => a.sizeId - b.sizeId);
  };

  // Artikel im alten Format
  const toArticle = (a, pizzaOnly = false) => ({
    id: a.id,
    name: a.name,
    description: a.description || "",
    prices: toPrices(a.prices, pizzaOnly),
    ingredients: (a.ingredients || [])
      .filter((i) => !BASE_INGREDIENTS.includes(lower(i.name)))
      .map((i) => ({ articlesId: i.id })),
    allergens: a.allergens || [],
    diets: a.diets || [],
    soldOut: a.soldOut === true,
    _ingredients: a.ingredients || [],
  });

  const base = import.meta.env.BASE_URL || "/";
  const response = await axios.get(`${base}data/${location}/menu.json`, {
    params: { t: Date.now() },
  });
  const menu = response.data;

  const groupOf = (key) => menu.groups.find((g) => GROUPS[key].includes(lower(g.name)));
  const articlesOf = (key) => {
    const group = groupOf(key);
    return group ? menu.articles.filter((a) => a.groupId === group.id) : [];
  };
  const extrasOf = (key) => {
    const extra = menu.extras.find((e) => EXTRAS[key].includes(lower(e.name)));
    return extra ? extra.items : [];
  };
  const hasSingle = (item) => item.prices.some((p) => p.sizeId === 2);
  const notFree = (item) => item.prices.some((p) => p.value > 0);

  // ------------------------------------------------------------ Pizza
  const filteredPizza = ref([]);
  const kidsMenu = ref(null);
  articlesOf("pizza").forEach((a) => {
    if (lower(a.name).includes("kidsmen")) {
      kidsMenu.value = toArticle(a);
    } else {
      filteredPizza.value.push(toArticle(a, true));
    }
  });
  // Screen 2 nimmt den Preis der ersten Pizza als Grundpreis -> Grundpizza nach vorn
  const grundIndex = filteredPizza.value.findIndex((a) => lower(a.name).includes("grundpizza"));
  if (grundIndex > 0) filteredPizza.value.unshift(filteredPizza.value.splice(grundIndex, 1)[0]);

  // ------------------------------------------------------------ Beläge (Screen 2)
  const extraArticles = (key) => extrasOf(key).map((i) => toArticle(i, true));

  // Soßen: ohne "als Grund"-Varianten und ohne kostenlose (Tomatensoße ist Standard)
  const filteredSauce = ref(
    extraArticles("sauce")
      .filter((s) => !lower(s.name).includes(" grund") && !lower(s.name).includes("ohne soße"))
      .filter(notFree)
      .map((s) => ({ ...s, name: s.name.replace(/\s+oben drauf/i, "") }))
  );
  const filteredPlantBased = ref(extraArticles("plant_based").filter(hasSingle).filter(notFree));
  const plantNames = filteredPlantBased.value.map((a) => lower(a.name));
  const filteredMeatFish = ref(extraArticles("meat_fish").filter(hasSingle).filter(notFree));
  const filteredVeggies = ref(extraArticles("veggies").filter(hasSingle).filter(notFree));
  // Käse: ohne "wenig Käse" (kostenlos) und ohne das, was schon unter Plant Based steht
  const filteredCheese = ref(
    extraArticles("cheese")
      .filter(hasSingle)
      .filter(notFree)
      .filter((c) => !plantNames.includes(lower(c.name)))
  );

  // Die drei Preisklassen der Beläge ergeben sich aus den Single-Preisen:
  // die drei häufigsten, aufsteigend. Mini/Jumbo je Klasse = häufigster Wert.
  const prices_self_arrange = { mini: [], single: [], jumbo: [] };
  const priceClasses = () => {
    const toppings = [
      ...filteredMeatFish.value,
      ...filteredVeggies.value,
      ...filteredCheese.value,
      ...filteredPlantBased.value,
    ];
    const price = (item, id) => (item.prices.find((p) => p.sizeId === id) || {}).value;
    const count = (values) => {
      const m = new Map();
      values.filter((v) => v !== undefined).forEach((v) => m.set(v, (m.get(v) || 0) + 1));
      return [...m.entries()].sort((a, b) => b[1] - a[1]);
    };
    const singles = count(toppings.map((t) => price(t, 2)))
      .slice(0, 3)
      .map(([v]) => v)
      .sort((a, b) => a - b);
    while (singles.length < 3) singles.push(singles[singles.length - 1] || 0);
    const fmt = (v) => ({ string: ((v || 0) / 100).toFixed(2).replace(".", ","), math: v || 0 });
    singles.forEach((single) => {
      const same = toppings.filter((t) => price(t, 2) === single);
      const mini = (count(same.map((t) => price(t, 1)))[0] || [0])[0];
      const jumbo = (count(same.map((t) => price(t, 3)))[0] || [0])[0];
      prices_self_arrange.mini.push(fmt(mini));
      prices_self_arrange.single.push(fmt(single));
      prices_self_arrange.jumbo.push(fmt(jumbo));
    });
  };
  priceClasses();

  // ------------------------------------------------------------ Zutatenliste
  // für die Zutaten bei den Baguettes (Screen 3) und die Symbole
  const allIngredients = ref([]);
  const addIngredient = (i) => {
    if (!allIngredients.value.find((el) => el.id === i.id)) {
      allIngredients.value.push({
        id: i.id,
        name: i.name,
        prices: toPrices(i.prices),
        allergens: i.allergens || [],
        diets: i.diets || [],
      });
    }
  };
  menu.extras.forEach((e) => e.items.forEach(addIngredient));
  menu.articles.forEach((a) => (a.ingredients || []).forEach(addIngredient));

  // ------------------------------------------------------------ Screen 3
  const filteredSalats = ref(articlesOf("salat").map((a) => toArticle(a)));
  const filteredSideDishes = ref(articlesOf("side_dishes").map((a) => toArticle(a)));
  const filteredDips = ref(articlesOf("dips").map((a) => toArticle(a)));
  const filteredDrinks = ref(articlesOf("drinks").map((a) => toArticle(a)));

  const filteredBaguettes = ref([]);
  const diyBaguette = ref(null);
  articlesOf("baguette").forEach((a) => {
    if (lower(a.name).includes("do it yourself")) {
      diyBaguette.value = toArticle(a);
    } else {
      filteredBaguettes.value.push(toArticle(a));
    }
  });

  // Zutaten für das Do-it-yourself-Baguette: alles mit Baguette-Preis,
  // in der Reihenfolge der Belag-Kategorien
  const diyIngredients = ref([]);
  if (diyBaguette.value) {
    const baguetteSize = sizes.find((s) => lower(s.name) === "baguette");
    const seen = new Set();
    allIngredients.value.forEach((i) => {
      const price = baguetteSize && i.prices.find((p) => p.sizeId === baguetteSize.id);
      if (price && price.value > 0 && !seen.has(lower(i.name))) {
        seen.add(lower(i.name));
        diyIngredients.value.push({ name: i.name, value: price.value });
      }
    });
  }

  // ------------------------------------------------------------ Angebote
  // Aktive Angebote aus FoodGenius (Stand: Abruf am Nachmittag vor Öffnung).
  // Sie erscheinen als Banner bei den Beilagen.
  const WEEKDAYS = ["montags", "dienstags", "mittwochs", "donnerstags", "freitags", "samstags", "sonntags"];
  const offerDays = (offer) => {
    const raw = [offer.days, ...(offer.targets || []).map((t) => t.weekdays)];
    const digits = new Set();
    raw.forEach((d) => {
      if (Array.isArray(d)) d.forEach((x) => /^[1-7]$/.test(String(x)) && digits.add(Number(x)));
      else if (typeof d === "string" && /^[1-7]+$/.test(d)) d.split("").forEach((x) => digits.add(Number(x)));
    });
    return [...digits];
  };
  const filteredSideDishesToday = ref([]);
  (menu.offers || []).forEach((offer) => {
    const target = (offer.targets || []).find((t) => t.articleId);
    const article = target && menu.articles.find((a) => a.id === target.articleId);
    const normal = article ? toArticle(article) : null;
    let value = normal && normal.prices[0] ? normal.prices[0].value : null;
    const fixed = target && (target.offerPrice ?? (String(offer.benefitKind).toLowerCase().includes("fixed") ? offer.benefitValue : null));
    if (fixed !== null && fixed !== undefined && !Number.isNaN(Number(fixed))) value = cents(fixed);
    const days = offerDays(offer);
    filteredSideDishesToday.value.push({
      name: offer.title || (normal && normal.name) || "Angebot",
      description: offer.claim || (normal && normal.description) || "",
      prices: value !== null ? [{ sizeId: 0, value }] : [],
      dayLabel: days.length === 1 ? `Nur ${WEEKDAYS[days[0] - 1]}` : "Angebot",
      groupId: article ? article.groupId : null,
      articleName: normal ? normal.name : "",
    });
  });

  // Beilagen nach Art getrennt (der Shop hat dafür keine Untergruppen)
  const side_dish_groups = [
    { name: "Pizzabrötchen", names: ["Pizzabrötchen", "Pizzabrot"] },
    { name: "Fingerfood", names: [] },
  ];
  const groupedSideDishes = ref([]);
  const restOffers = [...filteredSideDishesToday.value];
  const rest = [...filteredSideDishes.value];
  side_dish_groups.forEach((group, index) => {
    const isLast = index === side_dish_groups.length - 1;
    const matches = (name) => !group.names.length || group.names.some((n) => name.includes(n));
    const articles = rest.filter((a) => matches(a.name));
    articles.forEach((a) => rest.splice(rest.indexOf(a), 1));
    // Angebote zum passenden Artikel, alle übrigen landen in der letzten Gruppe
    const offers = restOffers.filter((o) => isLast || (o.articleName && matches(o.articleName)));
    offers.forEach((o) => restOffers.splice(restOffers.indexOf(o), 1));
    if (articles.length || offers.length) {
      groupedSideDishes.value.push({ name: group.name, articles, offers });
    }
  });

  // Getränke nach Größe gruppiert (Wasser und Wein haben beide 0,75 l, daher zusätzlich Name)
  const drink_groups = [
    { name: "Limo", sizes: ["1 l"] },
    { name: "Dosen", sizes: ["0,33 l"] },
    { name: "Säfte", sizes: ["0,2 l"] },
    { name: "Wasser", names: ["Mineralwasser"] },
    { name: "Weine", sizes: ["0,75 l"] },
    { name: "Weitere", sizes: [] },
  ];
  const shorten_drink_name = (name) => name.replace(/\s*\d+([.,]\d+)?\s*[lL]$/, "").trim();
  const groupedDrinks = ref([]);
  const restDrinks = filteredDrinks.value.filter((d) => d.prices.length);
  drink_groups.forEach((group) => {
    const articles = [];
    for (let i = restDrinks.length - 1; i >= 0; i--) {
      const element = restDrinks[i];
      const size = sizes.find((s) => s.id === element.prices[0].sizeId);
      const sizeName = size ? lower(size.name) : "";
      const matchesName = group.names && group.names.some((n) => element.name.includes(n));
      const matchesSize = group.sizes && group.sizes.some((s) => lower(s) === sizeName);
      const isRest = !group.names && group.sizes && !group.sizes.length;
      if (matchesName || matchesSize || isRest) {
        articles.unshift({ name: shorten_drink_name(element.name), prices: element.prices });
        restDrinks.splice(i, 1);
      }
    }
    if (articles.length) {
      const sizeIds = articles.map((a) => a.prices[0].sizeId);
      const sameSize = sizeIds.every((id) => id === sizeIds[0]);
      const size = sizes.find((s) => s.id === sizeIds[0]);
      const sizeName = size ? size.name.replace(" ", " ") : "";
      groupedDrinks.value.push({
        name: sameSize && size ? `${group.name} ${sizeName}` : group.name,
        size: sameSize && size ? size.name : "",
        articles,
      });
    }
  });

  // ------------------------------------------------------------ Symbole
  // Aus FoodGenius: Diäten (vegan, vegetarisch) und Allergene (Fisch, Krebstiere,
  // Weichtiere) am Artikel oder an allen Zutaten. Fehlt die Angabe, gibt es kein Symbol.
  // Rind/Schwein/Geflügel gibt es in FoodGenius nicht als Allergen -> kommen nicht vor.
  const getDietFlags = (article) => {
    const flags = [];
    const own = (article.diets || []).map(lower);
    const allergens = (article.allergens || []).map(lower);
    const parts = (article._ingredients || []).filter(
      (i) => !BASE_INGREDIENTS.includes(lower(i.name))
    );
    parts.forEach((i) => (i.allergens || []).forEach((a) => allergens.push(lower(a))));
    if (allergens.some((a) => FISH_ALLERGENS.some((f) => a.includes(f)))) flags.push("fisch");
    const allHave = (diet) =>
      parts.length > 0 && parts.every((i) => (i.diets || []).map(lower).includes(diet));
    if (own.includes("vegan") || (!own.length && allHave("vegan"))) {
      flags.push("vegan");
    } else if (own.includes("vegetarisch") || (!own.length && allHave("vegetarisch"))) {
      flags.push("vegetarisch");
    }
    flags.forEach((f) => {
      if (!usedDietFlags.value.includes(f)) usedDietFlags.value.push(f);
    });
    return flags;
  };

  return {
    pizzen: filteredPizza,
    kidsMenu,
    saucen: filteredSauce,
    prices: prices_self_arrange,
    meatFish: filteredMeatFish,
    veggies: filteredVeggies,
    cheese: filteredCheese,
    plantBased: filteredPlantBased,
    salats: filteredSalats,
    sideDishes: filteredSideDishes,
    sideDishGroups: groupedSideDishes,
    dips: filteredDips,
    drinks: filteredDrinks,
    drinkGroups: groupedDrinks,
    sizes,
    baguettes: filteredBaguettes,
    diyBaguette,
    diyIngredients,
    sideDishesToday: filteredSideDishesToday,
    ingredients: allIngredients,
    getDietFlags,
    store: menu.store,
    fetchedAt: menu.fetchedAt,
    route,
  };
}
