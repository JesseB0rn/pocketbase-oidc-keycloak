import pb from "@/pocketbase";
import { defineStore } from "pinia";
import { ref } from "vue";
import router from "@/router";

const AuthLocalStorageKeys = {
  OIDCState: "pk_oidc_state",
  OIDCVerifier: "pk_oidc_verifier",
  PBAuthStore: "pb_auth",
};

export const useAuthStore = defineStore("auth", () => {
  const user = ref(pb.authStore.record);

  async function loginOIDC() {
    const redirectUrl = `${window.location.origin}/auth/callback`;

    // Get list of OAuth2 providers configured in PocketBase
    const authMethods = await pb.collection("users").listAuthMethods();
    console.log("Auth Methods:", authMethods);

    const oidcProvider = authMethods.oauth2.providers.find((p) => p.name === "oidc");
    if (!oidcProvider) {
      alert("OIDC provider not found");
      return;
    }

    // Save state and verifier for later validation
    localStorage.setItem(AuthLocalStorageKeys.OIDCState, oidcProvider.state);
    localStorage.setItem(AuthLocalStorageKeys.OIDCVerifier, oidcProvider.codeVerifier);

    window.location.href = oidcProvider.authUrl + redirectUrl;
  }

  async function OIDCcallbackReceived(code, state) {
    const storedState = localStorage.getItem(AuthLocalStorageKeys.OIDCState);
    const verifier = localStorage.getItem(AuthLocalStorageKeys.OIDCVerifier);

    if (state !== storedState) {
      alert("Invalid state parameter");
      return;
    }

    try {
      // Exchange the authorization code for an access token and authenticate the user
      const rec = await pb.collection("users").authWithOAuth2Code("oidc", code, verifier, `${window.location.origin}/auth/callback`);
      // Pinia ref update
      console.log("Auth record:", JSON.stringify(rec));

      user.value = rec.record;
      localStorage.setItem(AuthLocalStorageKeys.PBAuthStore, pb.authStore.exportToCookie());

      console.log("User authenticated:", this.user);

      // Redirect to the home page or dashboard after successful authentication
      router.push("/");
    } catch (error) {
      console.error("Authentication failed:", error, error?.data ? JSON.stringify(error.data) : "no error.data");
      alert("Authentication failed");
    }
  }

  async function logout() {
    await pb.authStore.clear();
    localStorage.removeItem(AuthLocalStorageKeys.PBAuthStore);
    user.value = null;
    console.log("User logged out");
  }

  return { loginOIDC, OIDCcallbackReceived, user, logout };
});
