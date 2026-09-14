<script setup>
// Mini-Symbole für die Legende und hinter den Produkten.
// Die Farbe kommt über currentColor aus dem Text, in dem sie stehen.
defineProps({
  flag: String,
  isLegend: Boolean,
});
</script>

<template>
  <svg
    class="diet-icon"
    :class="{ 'is-legend': isLegend }"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- vegan: Keimling -->
    <g v-if="flag === 'vegan'">
      <path d="M11.1 22h1.8v-8h-1.8z" />
      <path
        d="M13 13.2c-.4-4 2.1-7.2 6.4-7.7.6 4.1-2 7.3-6.4 7.7z"
      />
      <path
        d="M11 15.4c.3-3.4-1.9-6.2-5.5-6.6-.5 3.5 1.8 6.3 5.5 6.6z"
      />
    </g>

    <!-- vegetarisch: Blatt -->
    <g v-else-if="flag === 'vegetarisch'">
      <path
        d="M20.6 2.6C10.5 3.3 4.2 8.7 4.2 16.2c0 1.3.2 2.5.7 3.6l-2.1 2.1 1.3 1.3 2.1-2.1c1.1.4 2.3.7 3.6.7 6 0 10.8-8.2 10.8-19.2z"
      />
    </g>

    <!-- Fisch -->
    <g v-else-if="flag === 'fisch'">
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M2.4 12c2.2-3.9 6.3-6.3 10.6-6.3 2.4 0 4.5.7 6.1 1.9l3.3-2.5v13.8l-3.3-2.5c-1.6 1.2-3.7 1.9-6.1 1.9-4.3 0-8.4-2.4-10.6-6.3zm6.9-1.6a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6z"
      />
    </g>

    <!-- Rind: Hörner oben, Ohren seitlich, breites Maul -->
    <g v-else-if="flag === 'rind'">
      <path d="M9.2 6.1C7.4 3.7 5.1 2.6 2.3 3.1c-.3 2.6.9 4.6 3.4 5.8z" />
      <path d="M14.8 6.1c1.8-2.4 4.1-3.5 6.9-3 .3 2.6-.9 4.6-3.4 5.8z" />
      <ellipse cx="3.5" cy="11.4" rx="2.7" ry="1.9" />
      <ellipse cx="20.5" cy="11.4" rx="2.7" ry="1.9" />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M12 5.4c4.1 0 6.8 2.7 6.8 6.5 0 4.4-2.9 7.7-6.8 7.7s-6.8-3.3-6.8-7.7c0-3.8 2.7-6.5 6.8-6.5zM9.3 9a1.2 1.2 0 100 2.4A1.2 1.2 0 009.3 9zm5.4 0a1.2 1.2 0 100 2.4A1.2 1.2 0 0014.7 9zm-2.7 4.2c-2.2 0-3.8 1.2-3.8 2.8s1.6 2.8 3.8 2.8 3.8-1.2 3.8-2.8-1.6-2.8-3.8-2.8zm-1.5 1.9a.9.9 0 100 1.8.9.9 0 000-1.8zm3 0a.9.9 0 100 1.8.9.9 0 000-1.8z"
      />
    </g>

    <!-- Schwein -->
    <g v-else-if="flag === 'schwein'">
      <path d="M4.6 3.9l3.6 2.5-2.2 2.7zM19.4 3.9l-1.4 5.2-2.2-2.7z" />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M12 5.8c4.2 0 7 2.7 7 6.7s-2.8 7.3-7 7.3-7-3.3-7-7.3 2.8-6.7 7-6.7zm-3 4.4a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zm6 0a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zm-3 3.4c-1.9 0-3.2 1.1-3.2 2.5s1.3 2.5 3.2 2.5 3.2-1.1 3.2-2.5-1.3-2.5-3.2-2.5zm-1.2 1.7a.8.8 0 100 1.6.8.8 0 000-1.6zm2.4 0a.8.8 0 100 1.6.8.8 0 000-1.6z"
      />
    </g>

    <!-- Geflügel: Henne mit Kamm und Schnabel -->
    <g v-else-if="flag === 'gefluegel'">
      <path
        d="M14.3 3.6c.5-.8 1.2-1 1.9-.6.4-.8 1.1-1 1.8-.6.6.3.8.9.7 1.6-.9-.5-1.9-.7-3-.7-.5 0-1 0-1.4.3z"
      />
      <path d="M19.9 8.6l3.2 1.1-3.2 1.3z" />
      <path d="M4.9 11.6C3.2 10.3 2 8.9 1.4 7.3c2.5 0 4.4.7 5.6 2.2z" />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M16.4 4c2.1 0 3.7 1.6 3.7 3.7 0 .9-.3 1.7-.8 2.3.9 1.2 1.4 2.7 1.4 4.3 0 3.6-2.9 6.2-7 6.2s-7-2.6-7-6.2c0-3.6 2.6-6.5 6.2-7.1.5-1.9 1.9-3.2 3.5-3.2zm.9 2.7a1.1 1.1 0 100 2.2 1.1 1.1 0 000-2.2z"
      />
      <path
        d="M9.6 20.2l1.6.4-.7 3-1.6-.4zM14 20.2l1.6.4-.7 3-1.6-.4z"
      />
    </g>
  </svg>
</template>
