import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import Location from "../views/Location.vue";

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/:location?/:screen?",
      name: "screen",
      component: HomeView,
    },
    {
      path: '/',
      component: HomeView
    },
    {
      path: '/home/:location/:screen',
      component: HomeView
    },
  ],
});

export default router;
