<script setup>
import DietIcon from "./DietIcon.vue";

// Legende unten auf allen drei Bildschirmen.
// Beschriftungen hier ändern, dann gilt es überall.
const legend = [
  { flag: "vegan", label: "vegan" },
  { flag: "vegetarisch", label: "vegetarisch" },
  { flag: "fisch", label: "Fisch & Meeresfrüchte" },
  { flag: "rind", label: "Rind" },
  { flag: "schwein", label: "Schwein" },
  { flag: "gefluegel", label: "Geflügel" },
];
</script>

<template>
  <div class="legend">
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
