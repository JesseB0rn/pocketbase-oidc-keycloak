<template>
  <div>
    <h2>Authenticating...</h2>
  </div>
</template>
<script setup>
import { onMounted } from "vue";
import pb from "../pocketbase/index.js";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/authStore.js";

const authStore = useAuthStore();

onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get("code");
  const state = urlParams.get("state");

  if (code && state) {
    await authStore.OIDCcallbackReceived(code, state);
  }
});
</script>
