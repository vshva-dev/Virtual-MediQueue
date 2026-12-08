import axios from "axios";

export const api = axios.create({
    baseURL: "/api",
    withCredentials: true,
    timeout: 15_000,
});

const sessionEvents = new EventTarget();
let refreshRequest = null;

export const onSessionExpired = (listener) => {
    sessionEvents.addEventListener("expired", listener);
    return () => sessionEvents.removeEventListener("expired", listener);
};

api.interceptors.response.use(
    (r) => r,
    async (error) => {
        const original = error.config;
        if (!original) return Promise.reject(error);

        const skipsRefresh = ["/auth/login", "/auth/register", "/auth/refresh"].includes(original.url);
        if (error.response?.status === 401 && !original._retry && !skipsRefresh) {
            original._retry = true;

            refreshRequest ??= api.post("/auth/refresh")
                .catch((refreshError) => {
                    if (refreshError.response?.status === 401) {
                        refreshError.sessionExpired = true;
                        sessionEvents.dispatchEvent(new Event("expired"));
                    }
                    throw refreshError;
                })
                .finally(() => {
                    refreshRequest = null;
                });
            await refreshRequest;
            return api(original);
        }
        return Promise.reject(error);
    }
);

export const errorMessage = (err, fallback = "Something went wrong") => {
    if (err?.sessionExpired) return "Your session expired. Please sign in again.";
    return (
        err?.response?.data?.details?.[0]?.message ||
        err?.response?.data?.message ||
        err?.message ||
        fallback
    );
};
