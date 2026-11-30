import { createRequestController } from "../utils/requests.js";

export function createAuthSession(api, storage, onSessionChange = () => {}) {
    let snapshot = { user: null, loading: true };
    let verifiedToken = null;
    let pending;
    const requests = createRequestController();
    const listeners = new Set();
    const publish = (value) => {
        snapshot = value;
        for (const listener of listeners) listener();
    };
    const cancelRequests = () => {
        requests.cancel();
        pending = undefined;
    };
    const logout = () => {
        cancelRequests();
        onSessionChange();
        verifiedToken = null;
        storage.removeItem("access_token");
        publish({ user: null, loading: false });
    };
    const expire = (token) => {
        if (storage.getItem("access_token") === token) logout();
    };

    const loadUser = () => {
        const token = storage.getItem("access_token");
        if (!token) {
            logout();
            return Promise.resolve();
        }
        if (pending?.token === token && pending.task.isCurrent()) return pending.promise;

        const task = requests.start();
        publish({ user: token === verifiedToken ? snapshot.user : null, loading: true });
        const promise = (async () => {
            try {
                const response = await api.get("/auth/me", { signal: task.signal });
                if (!task.isCurrent() || storage.getItem("access_token") !== token) return;
                verifiedToken = token;
                publish({ user: response.data, loading: false });
            } catch (error) {
                if (!task.isCurrent() || storage.getItem("access_token") !== token) return;
                if ([401, 403].includes(error.response?.status)) expire(token);
                else publish({ ...snapshot, loading: false });
            } finally {
                if (pending?.task === task) pending = undefined;
            }
        })();
        pending = { token, task, promise };
        return promise;
    };

    const login = async (email, password) => {
        cancelRequests();
        onSessionChange();
        const task = requests.start();
        try {
            const response = await api.post("/auth/login", { email, password }, {
                signal: task.signal, skipAuth: true,
            });
            if (!task.isCurrent()) throw new DOMException("Request canceled", "AbortError");
            onSessionChange();
            verifiedToken = response.data.access_token;
            storage.setItem("access_token", verifiedToken);
            publish({ user: response.data.user, loading: false });
            return response.data;
        } catch (error) {
            if (task.isCurrent()) publish({ ...snapshot, loading: false });
            throw error;
        }
    };

    const updateProfile = async (data) => {
        const token = storage.getItem("access_token");
        const userId = snapshot.user?.id;
        if (!token || !userId) throw new Error("Vui lòng đăng nhập lại.");
        cancelRequests();
        const task = requests.start();
        const response = await api.patch("/users/me", data, { signal: task.signal });
        if (!task.isCurrent() || storage.getItem("access_token") !== token || snapshot.user?.id !== userId) {
            throw new DOMException("Request canceled", "AbortError");
        }
        publish({ user: response.data, loading: false });
        return response.data;
    };

    const changePassword = async (data) => {
        const token = storage.getItem("access_token");
        const userId = snapshot.user?.id;
        if (!token || !userId) throw new Error("Vui lòng đăng nhập lại.");
        cancelRequests();
        const task = requests.start();
        const response = await api.post("/auth/change-password", data, { signal: task.signal });
        if (!task.isCurrent() || storage.getItem("access_token") !== token || snapshot.user?.id !== userId) {
            throw new DOMException("Request canceled", "AbortError");
        }
        logout();
        return response.data;
    };

    return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        loadUser, login, logout, expire, cancelRequests, updateProfile, changePassword,
        register: (data) => api.post("/auth/register", data, { skipAuth: true }),
    };
}
