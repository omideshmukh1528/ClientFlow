import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

function getApiBaseUrl() {
    if (!import.meta.env.PROD) {
        return configuredApiUrl || "http://localhost:5000/api";
    }

    if (!configuredApiUrl) {
        throw new Error("VITE_API_URL must be set for production builds.");
    }

    let url;

    try {
        url = new URL(configuredApiUrl);
    } catch {
        throw new Error("VITE_API_URL must be a valid absolute URL.");
    }

    const apiPath = url.pathname.replace(/\/+$/, "");

    if (
        url.protocol !== "https:" ||
        !apiPath.endsWith("/api") ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
    ) {
        throw new Error(
            "VITE_API_URL must use HTTPS and end with /api."
        );
    }

    return url.toString().replace(/\/+$/, "");
}

const api = axios.create({
    baseURL: getApiBaseUrl(),
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
});

let accessToken = null;
let sessionExpiredHandler = null;

export function setAccessToken(token) {
    accessToken = token;
}

export function setSessionExpiredHandler(handler) {
    sessionExpiredHandler = handler;
}

api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization =
            `Bearer ${accessToken}`;
    }

    return config;
});

api.interceptors.response.use(
    response => response,
    error => {
        const config = error.config;
        const authorization = config?.headers?.Authorization ||
            config?.headers?.authorization;
        const authEndpoint = /\/auth\/(?:login|register)\/?$/
            .test(config?.url || "");

        if (
            error.response?.status === 401 &&
            !config?.skipSessionExpiry &&
            !authEndpoint &&
            accessToken &&
            authorization === `Bearer ${accessToken}`
        ) {
            accessToken = null;
            sessionExpiredHandler?.();
        }

        return Promise.reject(error);
    }
);

export default api;