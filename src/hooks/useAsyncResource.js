import { useCallback, useEffect, useRef, useState } from "react";
import { createRequestController } from "../utils/requests";
import { getApiErrorMessage } from "../utils/apiErrors";

export function useAsyncResource(loader, initialData) {
    const [requests] = useState(createRequestController);
    const mounted = useRef(false);
    const [state, setState] = useState(() => ({
        loader, data: initialData, loading: true, error: "",
    }));

    const execute = useCallback((...args) => {
        if (!mounted.current) return Promise.resolve();
        const task = requests.start();
        return Promise.resolve()
            .then(() => {
                if (task.isCurrent() && mounted.current) return loader(task.signal, ...args);
            })
            .then((data) => {
                if (!task.isCurrent() || !mounted.current) return;
                setState({ loader, data, loading: false, error: "" });
                return data;
            })
            .catch((error) => {
                if (!task.isCurrent() || !mounted.current) return;
                setState((previous) => ({
                    ...previous, loader, loading: false, error: getApiErrorMessage(error),
                }));
            });
    }, [loader, requests]);

    useEffect(() => {
        mounted.current = true;
        execute();
        return () => {
            mounted.current = false;
            requests.cancel();
        };
    }, [execute, requests]);

    const reload = useCallback((...args) => {
        if (!mounted.current) return Promise.resolve();
        setState((previous) => ({ ...previous, loading: true, error: "" }));
        return execute(...args);
    }, [execute]);
    const setError = useCallback((error) => {
        if (mounted.current) setState((previous) => ({ ...previous, error }));
    }, []);

    const current = state.loader === loader ? state : { data: initialData, loading: true, error: "" };
    return { data: current.data, loading: current.loading, error: current.error, reload, setError };
}
