<script setup>
// import { useRouter } from "vue-router";

// const router = useRouter();

// const chooseLocation = (loc) => {

//   if (loc === "sittensen") {
//     window.loc = 'Sittensen';
//     window.apiurl =
//       "https://onlineshop.pizza-flitza.de/sittensen/data/storeMenucard.json";
//   } else {
//     window.loc = 'Zeven';
//     window.apiurl =
//       "https://onlineshop.pizza-flitza.de/zeven/data/storeMenucard.json";
//   }
//   router.push({ path: "/home" });
// };
</script>


<template>
  <div class="page-wrapper">
    <main class="main-wrapper">
      <div
        id="w-node-_6e1c56a9-ddbf-fcaa-d427-913c9a8e2449-687e38b7"
        class="content-wrapper"
      >
        <div class="container is-selcetion">
          <h1
            id="w-node-_527eb22e-06a1-9221-fc46-628adfa3dee3-687e38b7"
            class="heading-style-h1 text-align-center"
          >
            Standort
          </h1>
          <a
            @click.prevent="chooseLocation('zeven')"
            href="#"
            class="link-block w-inline-block"
          >
            <div>Zeven</div>
          </a>
          <a href="#" class="link-block w-inline-block" style="opacity: 0">
            <div>-</div>
          </a>
          <a
            @click.prevent="chooseLocation('sittensen')"
            href="#"
            class="link-block w-inline-block"
          >
            <div>Sittensen</div>
          </a>
        </div>
      </div>
    </main>
  </div>
</template>
