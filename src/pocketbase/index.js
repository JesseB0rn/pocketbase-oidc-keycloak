import PocketBase from "pocketbase";

const pb = new PocketBase("http://localhost:8090");

const saved = localStorage.getItem("pb_auth");
if (saved) pb.authStore.loadFromCookie(saved);

export default pb;
