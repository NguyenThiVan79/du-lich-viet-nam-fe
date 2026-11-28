import axios from "axios";
import { getAuthVersion, notifyAuthExpiry } from "./authEvents.js";

const api = axios.create({
    baseURL: import.meta.env?.VITE_API_URL || "http://127.0.0.1:8000/api",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json"
    }
});

// Tự động gắn JWT vào mỗi request
api.interceptors.request.use((config) => {
    const token = config.skipAuth ? null : localStorage.getItem("access_token");
    config.authToken = token;
    config.authVersion = getAuthVersion();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use((response) => response, (error) => {
    const config = error.config;
    if (error.response?.status === 401 && config?.authToken
        && config.authVersion === getAuthVersion()
        && localStorage.getItem("access_token") === config.authToken) {
        notifyAuthExpiry(config.authToken);
    }
    return Promise.reject(error);
});

export default api;
