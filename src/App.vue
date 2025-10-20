<script setup>
import { RouterLink, RouterView } from "vue-router";
import pb from "./pocketbase/index.js";
import { useAuthStore } from "./stores/authStore.js";

const authStore = useAuthStore();
</script>

<template>
  <button @click="authStore.loginOIDC()">Login</button>
  <!-- <button @click="login_pw">Login PW</button> -->
  <button @click="authStore.logout()">Logout</button>
  <span>current user: {{ authStore.user?.email ?? "" }}</span>
  <RouterView />
</template>

<style scoped></style>
