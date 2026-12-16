<script setup>
import { computed } from "vue";
import DietIcon from "./DietIcon.vue";
import { usedDietFlags } from "../composables/getData";

// Legende unten auf allen drei Bildschirmen.
// Beschriftungen hier ändern, dann gilt es überall.
// Gezeigt werden nur Symbole, die auf der Karte auch vorkommen
// (sie kommen aus den Diäten/Allergenen in FoodGenius).
const allLegend = [
  { flag: "vegan", label: "vegan" },
  { flag: "vegetarisch", label: "vegetarisch" },
  { flag: "fisch", label: "Fisch & Meeresfrüchte" },
  { flag: "rind", label: "Rind" },
  { flag: "schwein", label: "Schwein" },
  { flag: "gefluegel", label: "Geflügel" },
];
const legend = computed(() => allLegend.filter((item) => usedDietFlags.value.includes(item.flag)));
</script>

<template>
  <div class="legend" v-if="legend.length">
    <div
      class="legend-item"
      v-for="(item, index) in legend"
      :key="`legend_${index}`"
    >
      <DietIcon :flag="item.flag" :isLegend="true" />
      <div class="legend-label">{{ item.label }}</div>
    </div>
  </div>
</template>
