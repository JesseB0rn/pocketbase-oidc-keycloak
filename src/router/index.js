import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import pb from "../pocketbase/index.js";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/auth/callback",
      name: "auth-callback",
      component: () => import("../views/AuthCallbackView.vue"),
    },
  ],
});

router.beforeEach((to, from, next) => {
  const saved = localStorage.getItem("pb_auth");
  if (saved) pb.authStore.loadFromCookie(saved);

  console.log("Router guard - current user:", pb.authStore.record);
  next();
});

export default router;
