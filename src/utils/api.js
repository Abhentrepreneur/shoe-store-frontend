// frontend/src/utils/api.js
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "https://shoe-factory-iota.vercel.app",
  withCredentials: true, // if you later use cookies
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
