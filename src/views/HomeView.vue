<script setup>
import Overview from "../components/Overview.vue";
import Screen1 from "../components/Screen1.vue";
import Screen2 from "../components/Screen2.vue";
import Screen3 from "../components/Screen3.vue";
// import axios from "axios";
// import { ref } from "vue";
import { useRoute } from "vue-router";
// import { useRouter } from "vue-router";
// const router = useRouter();
const route = useRoute();
/*
const ids = {
  zeven: {
    pizza: 18,
    sauce: 24,
    meat_fish: 25,
    veggies: 26,
    cheese: 27,
    salat: 1053,
    side_dishes: 22,
    dips: 51,
    drinks: 21,
    baguette: 19,
    ingredients: 23,
  },
  sittensen: {
    pizza: 18,
    sauce: 24,
    meat_fish: 25,
    veggies: 26,
    cheese: 35,
    salat: 20,
    side_dishes: 64,
    dips: 43,
    drinks: 21,
    baguette: 19,
    ingredients: 23,
  },
};

const findArticleGroupById = (obj, id) => {
  if (obj.id === id) {
    return obj;
  } else if (obj.articleGroups) {
    for (let i = 0; i < obj.articleGroups.length; i++) {
      const match = findArticleGroupById(obj.articleGroups[i], id);
      if (match) {
        return match;
      }
    }
  }
  return null;
};

const getId = (name) => {
  if (route.params.location === "zeven") {
    return ids.zeven[name];
  } else {
    return ids.sittensen[name];
  }
};

const filteredPizza = ref([]);
const filterPizza = () => {
  const pizza = findArticleGroupById(data.value, getId("pizza"));
  filteredPizza.value = [];
  pizza.articles.forEach((element) => {
    if (
      (element.availabilities.length === 1 &&
        element.availabilities[0].value === true) ||
      (element.availabilities.length === 3 &&
        new Date(element.availabilities[0].value) > new Date() &&
        new Date(element.availabilities[1].value) < new Date())
    ) {
      filteredPizza.value.push(element);
    }
  });
};

const filteredSauce = ref([]);
const filterSauce = () => {
  const sauce = findArticleGroupById(data.value, getId("sauce"));
  filteredSauce.value = [];
  sauce.articles.forEach((element) => {
    if (
      !element.name.includes(" Grund") &&
      !element.name.includes("ohne Soße")
    ) {
      filteredSauce.value.push(element);
      const newName = element.name.replace(" oben drauf", "");
      filteredSauce.value[filteredSauce.value.length - 1].name = newName;
    }
  });
};

const filteredMeatFish = ref([]);
const filter_meat_fish = () => {
  const meat_fish = findArticleGroupById(data.value, getId("meat_fish"));
  filteredMeatFish.value = [];
  meat_fish.articles.forEach((element) => {
    if (!element.name.includes(" Grund")) {
      filteredMeatFish.value.push(element);
    }
  });
};

const filteredVeggies = ref([]);
const filter_veggies = () => {
  const veggies = findArticleGroupById(data.value, getId("veggies"));
  filteredVeggies.value = [];
  veggies.articles.forEach((element) => {
    filteredVeggies.value.push(element);
  });
};

const filteredCheese = ref([]);
const filter_cheese = () => {
  const cheese = findArticleGroupById(data.value, getId("cheese"));
  filteredCheese.value = [];
  cheese.articles.forEach((element) => {
    if (!element.name.includes("veganer Käse statt Gouda")) {
      filteredCheese.value.push(element);
    }
  });
};

const filteredSalats = ref([]);
const filter_salats = () => {
  const salat = findArticleGroupById(data.value, getId("salat"));
  filteredSalats.value = [];
  salat.articles.forEach((element) => {
    filteredSalats.value.push(element);
  });
};

const filteredSideDishes = ref([]);
const filter_side_dishes = () => {
  const side_dishes = findArticleGroupById(data.value, getId("side_dishes"));
  filteredSideDishes.value = [];
  side_dishes.articles.forEach((element) => {
    filteredSideDishes.value.push(element);
  });
};

const filteredDips = ref([]);
const filter_dips = () => {
  const dips = findArticleGroupById(data.value, getId("dips"));
  filteredDips.value = [];
  dips.articles.forEach((element) => {
    filteredDips.value.push(element);
  });
};

const filteredDrinks = ref([]);
const filter_drinks = () => {
  const drinks = findArticleGroupById(data.value, getId("drinks"));
  filteredDrinks.value = [];
  drinks.articles.forEach((element) => {
    filteredDrinks.value.push(element);
  });
};

const filteredBaguettes = ref([]);
const filter_baguettes = () => {
  const baguette = findArticleGroupById(data.value, getId("baguette"));
  filteredBaguettes.value = [];
  baguette.articles.forEach((element) => {
    filteredBaguettes.value.push(element);
  });
};

const allIngredients = ref([]);
const collect_ingredients = () => {
  const ingredients = findArticleGroupById(data.value, getId("ingredients"));
  allIngredients.value = [];
  ingredients.articleGroups.forEach((group) => {
    group.articles.forEach((article) => {
      allIngredients.value.push(article);
    });
  });
};

const data = ref({});
// später dyn ermitteln ?
const prices_self_arrange = {
  mini: [
    {
      string: "1,20",
      math: 120,
    },
    {
      string: "2,10",
      math: 210,
    },
    {
      string: "2,60",
      math: 260,
    },
  ],
  single: [
    {
      string: "2,10",
      math: 210,
    },
    {
      string: "2,50",
      math: 250,
    },
    {
      string: "3,40",
      math: 340,
    },
  ],
  jumbo: [
    {
      string: "2,50",
      math: 250,
    },
    {
      string: "3,40",
      math: 340,
    },
    {
      string: "4,90",
      math: 490,
    },
  ],
};

axios.get(`${window.apiurl}`).then((response) => {
  data.value = response.data;
  filterPizza();
  filterSauce();
  filter_meat_fish();
  filter_veggies();
  filter_cheese();
  filter_salats();
  filter_side_dishes();
  filter_dips();
  filter_drinks();
  filter_baguettes();
  collect_ingredients();
});
*/
</script>

<template>
  <main>
    <Screen1 v-if="route.params.screen == 1" :pizzen="filteredPizza" />
    <Screen2
      v-else-if="route.params.screen == 2"
      :pizzen="filteredPizza"
      :saucen="filteredSauce"
      :prices="prices_self_arrange"
      :meatFish="filteredMeatFish"
      :veggies="filteredVeggies"
      :cheese="filteredCheese"
    />
    <Screen3
      v-else-if="route.params.screen == 3"
      :salats="filteredSalats"
      :sideDishes="filteredSideDishes"
      :dips="filteredDips"
      :drinks="filteredDrinks"
      :baguettes="filteredBaguettes"
      :ingredients="allIngredients"
    />
    <Overview v-else />
  </main>
</template>
