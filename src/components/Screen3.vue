<script setup>
import { onBeforeMount, ref } from "vue";
import { getData } from "../composables/getData";
import { useFitToScreen } from "../composables/useFitToScreen";
import DietIcon from "./DietIcon.vue";
import LegendBar from "./LegendBar.vue";

const salats = ref([]);
const sideDishes = ref([]);
const sideDishesToday = ref([]);
const sideDishGroups = ref([]);
const dips = ref([]);
const drinks = ref([]);
const drinkGroups = ref([]);
const sizes = ref([]);
const baguettes = ref([]);
const diyBaguette = ref(null);
const diyIngredients = ref([]);
const ingredients = ref([]);
const prices = ref([]);
const container = ref(null);

const fetchData = async () => {
  const fullData = await getData();
  salats.value = fullData.salats.value;
  sideDishes.value = fullData.sideDishes.value;
  sideDishesToday.value = fullData.sideDishesToday.value;
  sideDishGroups.value = fullData.sideDishGroups.value;
  dips.value = fullData.dips.value;
  prices.value = fullData.prices;
  drinks.value = fullData.drinks.value;
  drinkGroups.value = fullData.drinkGroups.value;
  sizes.value = fullData.sizes;
  baguettes.value = fullData.baguettes.value;
  baguettes.value.forEach((element) => {
    element.dietFlags = fullData.getDietFlags(element);
  });
  diyBaguette.value = fullData.diyBaguette.value;
  diyIngredients.value = fullData.diyIngredients.value;
  ingredients.value = fullData.ingredients.value;
};

onBeforeMount(() => {
  fetchData();
});

useFitToScreen(container);

// für den Hinweis auf dem Tagesangebot, z.B. "nur montags"
const getTodayName = () => {
  const weekdays = [
    "sonntags",
    "montags",
    "dienstags",
    "mittwochs",
    "donnerstags",
    "freitags",
    "samstags",
  ];
  return weekdays[new Date().getDay()];
};

// const { sizes, ingredients } = toRefs(props);

const getPrice = (price) => {
  const p = (price / 100).toFixed(2).replace(".", ",");
  return p;
};

const getSize = (id) => {
  const size = sizes.value.find((size) => size.id === id);
  return size.name;
};

const getIngredient = (thisIngredients) => {
  let ingredientsList = [];
  thisIngredients.forEach((elem) => {
    const ingredient = ingredients.value.find(
      (ingredient) => ingredient.id === elem.articlesId
    );
    if (ingredient && ingredient.name) {
      if (ingredient.name.includes("BaguetteSalat")) {
        ingredientsList.push("Salat");
      } else {
        ingredientsList.push(ingredient.name);
      }
    } else {
      console.log("ingredient nicht gefunden: ", elem);
      ingredientsList.push("?");
    }
  });
  if (ingredientsList.length) {
    return ingredientsList.join(", ");
  } else {
    return "-";
  }
};
</script>

<template>
  <div class="page-wrapper">
    <main class="main-wrapper">
      <div
        id="w-node-_88128173-ba83-e80d-74ec-34a09b97115b-3d67580d"
        class="content-wrapper"
      >
        <div class="container is-grid-screen-3" ref="container">
          <div
            id="w-node-_9d5a2b14-a823-63aa-53ab-f0b263ed6f02-3d67580d"
            class="heading-wrapper"
          >
            <h1 class="heading-style-h1">
              Salate, Baguettes, Getränke und mehr
            </h1>
          </div>
          <div
            id="w-node-_9d5a2b14-a823-63aa-53ab-f0b263ed6f01-3d67580d"
            class="container-inner is-with-card"
          >
            <div class="text-bold">
              Frische salate<br /><span class="text-medium is-size-medium"
                >Mit div. Blattsalaten, Gurke, Tomaten, Karotten, usw.
                (saisonale Varianten möglich)</span
              >
            </div>
            <div
              v-if="ingredients.length"
              id="w-node-ef634821-5846-417d-5b34-4ac807eb5879-3d67580d"
              class="card-wrapper is-auto-column is-wide-first"
            >
              <div class="card-inner">
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">Salate</h3>
                  <div class="info-text">inkl. Dressing gratis</div>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(salat, index) in salats"
                    :key="`salat_${index}`"
                  >
                    <div class="list-item-data">{{ salat.name }}</div>
                    <div class="product-price">
                      <div class="product-price-value">
                        {{ getPrice(salat.prices[0].value) }}
                      </div>
                      <div class="product-price-currency">€</div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="card-inner"
                v-for="(group, index) in sideDishGroups"
                :key="`sideDishGroup_${index}`"
              >
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">{{ group.name }}</h3>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(sideDish, dishIndex) in group.articles"
                    :key="`sideDish_${index}_${dishIndex}`"
                  >
                    <div class="list-item-data">{{ sideDish.name }}</div>
                    <div class="product-price">
                      <div class="product-price-value">
                        {{ getPrice(sideDish.prices[0].value) }}
                      </div>
                      <div class="product-price-currency">€</div>
                    </div>
                  </div>
                </div>
                <div
                  class="offer-banner"
                  v-for="(offer, offerIndex) in group.offers"
                  :key="`offer_${index}_${offerIndex}`"
                >
                  <div class="offer-banner-day">
                    {{ offer.dayLabel || `Nur ${getTodayName()}` }}
                  </div>
                  <div class="offer-banner-row">
                    <div>{{ offer.name }}</div>
                    <div class="product-price">
                      <div class="product-price-value">
                        {{ offer.prices.length ? getPrice(offer.prices[0].value) : "" }}
                      </div>
                      <div class="product-price-currency">€</div>
                    </div>
                  </div>
                  <div class="offer-banner-description">
                    {{ offer.description }}
                  </div>
                </div>
              </div>
              <div class="card-inner">
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">Dips</h3>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(dip, index) in dips"
                    :key="`dips_${index}`"
                  >
                    <div class="list-item-data">{{ dip.name }}</div>
                    <div class="product-price">
                      <div class="product-price-value">
                        {{ getPrice(dip.prices[0].value) }}
                      </div>
                      <div class="product-price-currency">€</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            id="w-node-_7bf642af-25aa-aa5b-3b9a-f845623e1f76-3d67580d"
            class="container-inner is-with-card"
          >
            <div class="text-bold">
              Kalte erfrischung<br /><span class="text-medium"
                >Was passt besser zu einer heißen Pizza als ein eiskaltes
                Getränk? Alle Preise inklusive Pfand.</span
              >
            </div>
            <div
              id="w-node-_7bf642af-25aa-aa5b-3b9a-f845623e1f7c-3d67580d"
              class="card-wrapper is-auto-column"
              v-if="ingredients.length"
            >
              <div
                class="card-inner"
                v-for="(group, index) in drinkGroups"
                :key="`drinkGroup_${index}`"
              >
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">{{ group.name }}</h3>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(drink, drinkIndex) in group.articles"
                    :key="`drinks_${index}_${drinkIndex}`"
                  >
                    <div class="list-item-data">{{ drink.name }}</div>
                    <div class="product-price">
                      <div class="product-price-volume" v-if="!group.size">
                        {{ getSize(drink.prices[0].sizeId) }}
                      </div>
                      <div class="product-price-value">
                        {{ getPrice(drink.prices[0].value) }}
                      </div>
                      <div class="product-price-currency">€</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="product-grid-bguette">
            <div class="heading-wrapper-card is-baguette">
              <h2 class="heading-style-h2">Baguettes<br /></h2>
              <div class="text-medium">Aus eigener Herstellung</div>
            </div>

            <div class="info-flag is-inline">
              <img
                src="../assets/images/zigzag.svg"
                loading="lazy"
                alt=""
                class="zigzag"
              />
              <div>
                Zu jedem Baguette
                <span class="text-medium">(inkl. Kräuterbutter)</span> gibt es
                einen Dip gratis
              </div>
            </div>

            <div class="diy-wrapper" v-if="diyBaguette">
              <div class="pruduct-head-wrapper">
                <div class="product-title">{{ diyBaguette.name }}</div>
                <div class="product-price">
                  <div class="product-price-value">
                    {{ getPrice(diyBaguette.prices[0].value) }}
                  </div>
                  <div class="product-price-currency">€</div>
                </div>
              </div>
              <div class="product-description">
                {{ getIngredient(diyBaguette.ingredients) }}
              </div>
              <div class="diy-subline">
                Hier zwei Zutaten nach Belieben dazuwählen:
              </div>
              <div class="diy-list">
                <div
                  class="list-item"
                  v-for="(ingredient, index) in diyIngredients"
                  :key="`diyIngredient_${index}`"
                >
                  <div class="list-item-data">{{ ingredient.name }}</div>
                  <div class="product-price">
                    <div class="product-price-value">
                      {{ getPrice(ingredient.value) }}
                    </div>
                    <div class="product-price-currency">€</div>
                  </div>
                </div>
              </div>
            </div>

            <div
              class="product-item"
              v-for="(baguette, index) in baguettes"
              :key="`baguettes_${index}`"
            >
              <div class="pruduct-head-wrapper">
                <div class="product-title">
                  {{ baguette.name }}
                  <span class="diet-icons">
                    <DietIcon
                      v-for="(flag, flagIndex) in baguette.dietFlags"
                      :key="`baguette_flag_${flagIndex}`"
                      :flag="flag"
                    />
                  </span>
                </div>
                <div class="product-price">
                  <div class="product-price-value">
                    {{ getPrice(baguette.prices[0].value) }}
                  </div>
                  <div class="product-price-currency">€</div>
                </div>
              </div>
              <div class="product-description">
                {{ getIngredient(baguette.ingredients) }}
              </div>
            </div>
          </div>
        </div>
        <div class="bottom-bar">
          <div class="text-size-small">
            Informationen zu den enthaltenen Allergenen finden Sie auf unserer
            Website.
          </div>
          <LegendBar />
          <a href="index.html" class="menu w-inline-block">
            <div class="icon-1x1-medium w-embed">
              <svg
                width="24"
                height="24"
                viewbox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g>
                  <path
                    d="M17 12C17 12.5523 17.4477 13 18 13C18.5523 13 19 12.5523 19 12C19 11.4477 18.5523 11 18 11C17.4477 11 17 11.4477 17 12Z"
                    stroke="white"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  ></path>
                  <path
                    d="M11 12C11 12.5523 11.4477 13 12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12Z"
                    stroke="white"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  ></path>
                  <path
                    d="M5 12C5 12.5523 5.44772 13 6 13C6.55228 13 7 12.5523 7 12C7 11.4477 6.55228 11 6 11C5.44772 11 5 11.4477 5 12Z"
                    stroke="white"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  ></path>
                </g>
              </svg>
            </div>
          </a>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Focus state style for keyboard navigation for the focusable elements */
*[tabindex]:focus-visible,
input[type="file"]:focus-visible {
  outline: 0.125rem solid #4d65ff;
  outline-offset: 0.125rem;
}
/* Get rid of top margin on first element in any rich text element */
.w-richtext > :not(div):first-child,
.w-richtext > div:first-child > :first-child {
  margin-top: 0 !important;
}
/* Get rid of bottom margin on last element in any rich text element */
.w-richtext > :last-child,
.w-richtext ol li:last-child,
.w-richtext ul li:last-child {
  margin-bottom: 0 !important;
}
/* Prevent all click and hover interaction with an element */
.pointer-events-off {
  pointer-events: none;
}
/* Enables all click and hover interaction with an element */
.pointer-events-on {
  pointer-events: auto;
}
/* Create a class of .div-square which maintains a 1:1 dimension of a div */
.div-square::after {
  content: "";
  display: block;
  padding-bottom: 100%;
}
/* Make sure containers never lose their center alignment */
.container-medium,
.container-small,
.container-large {
  margin-right: auto !important;
  margin-left: auto !important;
}
/*
Make the following elements inherit typography styles from the parent and not have hardcoded values.
Important: You will not be able to style for example "All Links" in Designer with this CSS applied.
Uncomment this CSS to use it in the project. Leave this message for future hand-off.
*/
/*
a,
.w-input,
.w-select,
.w-tab-link,
.w-nav-link,
.w-dropdown-btn,
.w-dropdown-toggle,
.w-dropdown-link {
  color: inherit;
  text-decoration: inherit;
  font-size: inherit;
}
*/
/* Apply "..." after 3 lines of text */
.text-style-3lines {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}
/* Apply "..." after 2 lines of text */
.text-style-2lines {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
/* Adds inline flex display */
.display-inlineflex {
  display: inline-flex;
}
/* These classes are never overwritten */
.hide {
  display: none !important;
}
@media screen and (max-width: 991px) {
  .hide,
  .hide-tablet {
    display: none !important;
  }
}
@media screen and (max-width: 767px) {
  .hide-mobile-landscape {
    display: none !important;
  }
}
@media screen and (max-width: 479px) {
  .hide-mobile {
    display: none !important;
  }
}
.margin-0 {
  margin: 0rem !important;
}
.padding-0 {
  padding: 0rem !important;
}
.spacing-clean {
  padding: 0rem !important;
  margin: 0rem !important;
}
.margin-top {
  margin-right: 0rem !important;
  margin-bottom: 0rem !important;
  margin-left: 0rem !important;
}
.padding-top {
  padding-right: 0rem !important;
  padding-bottom: 0rem !important;
  padding-left: 0rem !important;
}
.margin-right {
  margin-top: 0rem !important;
  margin-bottom: 0rem !important;
  margin-left: 0rem !important;
}
.padding-right {
  padding-top: 0rem !important;
  padding-bottom: 0rem !important;
  padding-left: 0rem !important;
}
.margin-bottom {
  margin-top: 0rem !important;
  margin-right: 0rem !important;
  margin-left: 0rem !important;
}
.padding-bottom {
  padding-top: 0rem !important;
  padding-right: 0rem !important;
  padding-left: 0rem !important;
}
.margin-left {
  margin-top: 0rem !important;
  margin-right: 0rem !important;
  margin-bottom: 0rem !important;
}
.padding-left {
  padding-top: 0rem !important;
  padding-right: 0rem !important;
  padding-bottom: 0rem !important;
}
.margin-horizontal {
  margin-top: 0rem !important;
  margin-bottom: 0rem !important;
}
.padding-horizontal {
  padding-top: 0rem !important;
  padding-bottom: 0rem !important;
}
.margin-vertical {
  margin-right: 0rem !important;
  margin-left: 0rem !important;
}
.padding-vertical {
  padding-right: 0rem !important;
  padding-left: 0rem !important;
}
</style>
