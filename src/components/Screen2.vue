<script setup>
import { onBeforeMount, ref } from "vue";
import { getData } from "../composables/getData";
import { useFitToScreen } from "../composables/useFitToScreen";
import LegendBar from "./LegendBar.vue";

const pizzen = ref([]);
const saucen = ref([]);
const prices = ref([]);
const meatFish = ref([]);
const veggies = ref([]);
const cheese = ref([]);
const plantBased = ref([]);
const container = ref(null);

const fetchData = async () => {
  const fullData = await getData();
  pizzen.value = fullData.pizzen.value;
  saucen.value = fullData.saucen.value;
  prices.value = fullData.prices;
  meatFish.value = fullData.meatFish.value;
  veggies.value = fullData.veggies.value;
  cheese.value = fullData.cheese.value;
  plantBased.value = fullData.plantBased.value;
};

onBeforeMount(() => {
  fetchData();
});

useFitToScreen(container);

const getPrice = (price) => {
  const p = (price / 100).toFixed(2).replace(".", ",");
  return p;
};

const getPriceCategory = (itemPrices) => {
  const thisSinglePrice = itemPrices.find((item) => item.sizeId === 2);
  if (thisSinglePrice.value === prices.value.single[0].math) return 1;
  if (thisSinglePrice.value === prices.value.single[1].math) return 2;
  if (thisSinglePrice.value === prices.value.single[2].math) return 3;
};
</script>

<template>
  <div class="page-wrapper">
    <main class="main-wrapper">
      <div
        id="w-node-_88128173-ba83-e80d-74ec-34a09b97115b-2af3a012"
        class="content-wrapper"
      >
        <div class="container is-grid-screen-2" ref="container">
          <div class="container-inner">
            <div class="heading-wrapper">
              <h1 class="heading-style-h1">Frische Pizza und Beläge</h1>
              <div class="text-bold">
                Stellen sie sich ihre Pizza selbst zusammen.
              </div>
            </div>
            <div class="info-card">
              <div>GrundPizza:</div>
              <div class="text-medium">
                Tomatensauce + gouda<br />oder veganer Käse statt Gouda
              </div>
            </div>
          </div>
          <div v-if="cheese.length" class="container-inner is-size-pricing">
            <div class="column">
              <div class="price-size-wrapper">
                <div class="price-size">
                  {{ getPrice(pizzen[0].prices[0].value) }}€
                </div>
                <div class="price-size-circle">
                  <div class="price-size-circle-inner"></div>
                </div>
              </div>
              <div class="flag">
                <img
                  src="../assets/images/flag.svg"
                  loading="lazy"
                  alt=""
                  class="image-flag"
                />
                <div class="heading-style-h3">Mini</div>
              </div>
            </div>
            <div class="column">
              <div class="price-size-wrapper">
                <div class="price-size">
                  {{ getPrice(pizzen[0].prices[1].value) }}€
                </div>
                <div class="price-size-circle single">
                  <div class="price-size-circle-inner"></div>
                </div>
              </div>
              <div class="flag">
                <img
                  src="../assets/images/flag.svg"
                  loading="lazy"
                  alt=""
                  class="image-flag"
                />
                <div class="heading-style-h3">Single</div>
              </div>
            </div>
            <div class="column">
              <div class="price-size-wrapper">
                <div class="price-size">
                  {{ getPrice(pizzen[0].prices[2].value) }}€
                </div>
                <div class="price-size-circle jumbo">
                  <div class="price-size-circle-inner"></div>
                </div>
              </div>
              <div class="flag">
                <img
                  src="../assets/images/flag.svg"
                  loading="lazy"
                  alt=""
                  class="image-flag"
                />
                <div class="heading-style-h3">Jumbo</div>
              </div>
            </div>
            <div
              id="w-node-c12924fb-28dd-325a-f0a5-ff0f27337415-2af3a012"
              class="column is-grid-center"
            >
              <div
                id="w-node-_773c9632-5012-e196-6c3e-1f55d8936001-2af3a012"
                class="column is-grid-right"
              >
                <div class="price-category-wrapper">
                  <div class="price-category opacity-0"></div>
                  <div class="price-category opacity-0"></div>
                  <div class="price-category"></div>
                </div>
                <div class="price-category-wrapper">
                  <div class="price-category opacity-0"></div>
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                </div>
                <div class="price-category-wrapper">
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                </div>
              </div>
              <div class="price-category-size">ca. 26cm Ø</div>
              <div class="price-category-price">
                {{ prices.mini[0].string }}€
              </div>
              <div class="price-category-price">
                {{ prices.mini[1].string }}€
              </div>
              <div class="price-category-price">
                {{ prices.mini[2].string }}€
              </div>
            </div>
            <div
              id="w-node-_5dcfd024-c5b4-0b88-926a-a55fa2fa7890-2af3a012"
              class="column is-grid-center"
            >
              <div
                id="w-node-_202ad45e-c9ee-c336-d8ed-1a321571d5d5-2af3a012"
                class="column is-grid-right"
              >
                <div class="price-category-wrapper">
                  <div class="price-category opacity-0"></div>
                  <div class="price-category opacity-0"></div>
                  <div class="price-category"></div>
                </div>
                <div class="price-category-wrapper">
                  <div class="price-category opacity-0"></div>
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                </div>
                <div class="price-category-wrapper">
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                </div>
              </div>
              <div class="price-category-size">ca. 32cm Ø</div>
              <div class="price-category-price">
                {{ prices.single[0].string }}€
              </div>
              <div class="price-category-price">
                {{ prices.single[1].string }}€
              </div>
              <div class="price-category-price">
                {{ prices.single[2].string }}€
              </div>
            </div>
            <div
              id="w-node-_620e7473-0387-b510-65a2-61a937001ed2-2af3a012"
              class="column is-grid-center"
            >
              <div
                id="w-node-_60884125-1f9b-c40c-084b-36879ca5c042-2af3a012"
                class="column is-grid-right"
              >
                <div class="price-category-wrapper">
                  <div class="price-category opacity-0"></div>
                  <div class="price-category opacity-0"></div>
                  <div class="price-category"></div>
                </div>
                <div class="price-category-wrapper">
                  <div class="price-category opacity-0"></div>
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                </div>
                <div class="price-category-wrapper">
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                  <div class="price-category"></div>
                </div>
              </div>
              <div class="price-category-size">ca. 40cm Ø</div>
              <div class="price-category-price">
                {{ prices.jumbo[0].string }}€
              </div>
              <div class="price-category-price">
                {{ prices.jumbo[1].string }}€
              </div>
              <div class="price-category-price">
                {{ prices.jumbo[2].string }}€
              </div>
            </div>
          </div>
          <div
            id="w-node-ef634821-5846-417d-5b34-4ac807eb5879-2af3a012"
            class="card-wrapper"
          >
            <div
              id="w-node-_947ae13f-46db-a3ab-be42-cd3549f728fd-2af3a012"
              class="card-inner"
            >
              <div class="heading-wrapper-card">
                <h3 class="heading-style-h3">Obst &amp; Gemüse</h3>
              </div>
              <div class="card-inner-list">
                <div
                  class="list-item"
                  v-for="(veggie, index) in veggies"
                  :key="`veggies_${index}`"
                >
                  <div class="list-item-data">{{ veggie.name }}</div>
                  <div class="price-category-wrapper">
                    <div class="price-category"></div>
                    <div
                      class="price-category"
                      v-if="getPriceCategory(veggie.prices) > 1"
                    ></div>
                    <div
                      class="price-category"
                      v-if="getPriceCategory(veggie.prices) > 2"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            <div
              id="w-node-b68b79a5-93b0-944a-0fd4-e9cf99d2727c-2af3a012"
              class="card-inner-wrapper"
            >
              <div
                id="w-node-_396f3b68-5a66-7da0-1c7f-df08e8b0bcf0-2af3a012"
                class="card-inner"
              >
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">Käse</h3>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(oneCheese, index) in cheese"
                    :key="`cheese_${index}`"
                  >
                    <div class="list-item-data">{{ oneCheese.name }}</div>
                    <div class="price-category-wrapper">
                      <div class="price-category"></div>
                      <div
                        class="price-category"
                        v-if="getPriceCategory(oneCheese.prices) > 1"
                      ></div>
                      <div
                        class="price-category"
                        v-if="getPriceCategory(oneCheese.prices) > 2"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                id="w-node-_3122de1c-4ea3-fa54-1391-81329d784283-2af3a012"
                class="card-inner"
              >
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">Pizzasaucen</h3>
                  <div class="info-text is-highlight">
                    Hollandaise &amp; Currysoße auch als Grund möglich
                  </div>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(sauce, index) in saucen"
                    :key="`sauce_${index}`"
                  >
                    <div class="list-item-data">{{ sauce.name }}</div>
                    <div class="list-item-price-wrapper">
                      <div
                        class="product-price"
                        v-for="(price, index) in sauce.prices"
                        :key="`sauce_price_${index}`"
                      >
                        <div class="product-price-value">
                          {{ getPrice(price.value) }}€
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="card-inner-wrapper">
              <div
                id="w-node-_9f150f93-1cec-7c44-d201-5c7b1843ac67-2af3a012"
                class="card-inner"
              >
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">Fisch &amp; Fleisch</h3>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(meat, index) in meatFish"
                    :key="`meat_${index}`"
                  >
                    <div class="list-item-data">{{ meat.name }}</div>
                    <div class="price-category-wrapper">
                      <div class="price-category"></div>
                      <div
                        class="price-category"
                        v-if="getPriceCategory(meat.prices) > 1"
                      ></div>
                      <div
                        class="price-category"
                        v-if="getPriceCategory(meat.prices) > 2"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="card-inner" v-if="plantBased.length">
                <div class="heading-wrapper-card">
                  <h3 class="heading-style-h3">Plant Based</h3>
                </div>
                <div class="card-inner-list">
                  <div
                    class="list-item"
                    v-for="(item, index) in plantBased"
                    :key="`plantBased_${index}`"
                  >
                    <div class="list-item-data">{{ item.name }}</div>
                    <div class="price-category-wrapper">
                      <div class="price-category"></div>
                      <div
                        class="price-category"
                        v-if="getPriceCategory(item.prices) > 1"
                      ></div>
                      <div
                        class="price-category"
                        v-if="getPriceCategory(item.prices) > 2"
                      ></div>
                    </div>
                  </div>
                </div>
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
