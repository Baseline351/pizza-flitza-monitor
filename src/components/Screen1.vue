<script setup>
import { onBeforeMount, ref } from "vue";
import { getData } from "../composables/getData";
import { useFitToScreen } from "../composables/useFitToScreen";
import DietIcon from "./DietIcon.vue";
import LegendBar from "./LegendBar.vue";

const pizzen = ref([]);
const kidsMenu = ref(null);
const sizes = ref([]);
const container = ref(null);

const fetchData = async () => {
  const fullData = await getData();
  pizzen.value = fullData.pizzen.value;
  sizes.value = fullData.sizes;
  pizzen.value.forEach((element) => {
    element.dietFlags = fullData.getDietFlags(element);
  });
  kidsMenu.value = fullData.kidsMenu.value;
  if (kidsMenu.value) {
    kidsMenu.value.dietFlags = fullData.getDietFlags(kidsMenu.value);
  }
};

onBeforeMount(() => {
  fetchData();
});

useFitToScreen(container);

const getPrice = (price) => {
  const p = (price / 100).toFixed(2).replace(".", ",");
  return p;
};

// Mini, Single und Jumbo werden als Punkt angezeigt, siehe Legende unten
const getSizeDot = (sizeId) => {
  if (sizeId === 1) return "is-mini";
  if (sizeId === 2) return "is-single";
  if (sizeId === 3) return "is-jumbo";
  return "";
};

// alle anderen Größen (z.B. Kidsmenü) behalten ihren Namen aus dem Shop
const getSize = (sizeId) => {
  const size = sizes.value.find((el) => el.id === sizeId);
  return size ? `${size.name}:` : "";
};
</script>

<template>
  <div class="page-wrapper">
    <main class="main-wrapper">
      <div class="content-wrapper">
        <div class="container" ref="container">
          <div class="heading-row">
            <div class="heading-wrapper">
              <h1 class="heading-style-h1">Leckere Empfehlungen des Hauses</h1>
            </div>
            <div class="extra-card" v-if="kidsMenu">
              <div class="pruduct-head-wrapper">
                <div class="product-title">
                  {{ kidsMenu.name }}
                  <span class="diet-icons">
                    <DietIcon
                      v-for="(flag, flagIndex) in kidsMenu.dietFlags"
                      :key="`kids_flag_${flagIndex}`"
                      :flag="flag"
                    />
                  </span>
                </div>
                <div class="product-price">
                  <div class="product-price-value">
                    {{ getPrice(kidsMenu.prices[0].value) }}
                  </div>
                  <div class="product-price-currency">€</div>
                </div>
              </div>
              <!-- fester Text, im Shop steht noch die alte Beschreibung -->
              <div class="product-description">Mit Belag und Saft nach Wahl</div>
            </div>
          </div>

          <div v-if="pizzen.length" class="product-grid-pizza">
            <div
              v-for="(pizza, index) in pizzen"
              class="product-item"
              :key="`pizza_${index}`"
            >
              <div class="product-title">
                {{ pizza.name }}
                <span class="diet-icons">
                  <DietIcon
                    v-for="(flag, flagIndex) in pizza.dietFlags"
                    :key="`pizza_flag_${flagIndex}`"
                    :flag="flag"
                  />
                </span>
              </div>
              <div class="product-description">
                {{ pizza.description }}
              </div>
              <div class="product-pricing-wrapper">
                <div
                  class="product-pricing-item"
                  v-for="(price, index) in pizza.prices"
                  :key="`price_${index}`"
                >
                  <div
                    class="size-dot"
                    :class="getSizeDot(price.sizeId)"
                    v-if="getSizeDot(price.sizeId)"
                  ></div>
                  <div class="product-item-size" v-else>
                    {{ getSize(price.sizeId) }}
                  </div>
                  <div class="product-price">
                    <div class="product-price-value">
                      {{ getPrice(price.value) }}
                    </div>
                    <div class="product-price-currency">€</div>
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
          <div class="legend">
            <div class="legend-item">
              <div class="size-dot is-mini"></div>
              <div class="legend-label">Mini</div>
            </div>
            <div class="legend-item">
              <div class="size-dot is-single"></div>
              <div class="legend-label">Single</div>
            </div>
            <div class="legend-item">
              <div class="size-dot is-jumbo"></div>
              <div class="legend-label">Jumbo</div>
            </div>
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
