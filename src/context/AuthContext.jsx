import { useEffect, useState, useSyncExternalStore } from "react";

import api from "../services/api";
import { AuthContext } from "./authContextValue";
import { createAuthSession } from "../services/authSession";
import { advanceAuthVersion, subscribeAuthExpiry } from "../services/authEvents";

export function AuthProvider({ children }) {
    const [session] = useState(() => createAuthSession(api, localStorage, advanceAuthVersion));
    const { user, loading } = useSyncExternalStore(
        session.subscribe, session.getSnapshot, session.getSnapshot
    );
    const { login, register, logout, loadUser, updateProfile, changePassword } = session;

    useEffect(() => {
        const unsubscribe = subscribeAuthExpiry(session.expire);
        const syncStorage = (event) => {
            if (event.key === "access_token" || event.key === null) {
                advanceAuthVersion();
                session.loadUser();
            }
        };
        window.addEventListener("storage", syncStorage);
        return () => {
            unsubscribe();
            window.removeEventListener("storage", syncStorage);
            session.cancelRequests();
        };
    }, [session]);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                loadUser,
                updateProfile,
                changePassword
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
