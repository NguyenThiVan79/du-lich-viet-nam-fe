let version = 0;
const listeners = new Set();

export const getAuthVersion = () => version;
export const advanceAuthVersion = () => { version += 1; };

export function subscribeAuthExpiry(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function notifyAuthExpiry(token) {
    for (const listener of listeners) listener(token);
}
