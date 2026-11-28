export function createRequestController() {
    let current;

    return {
        start() {
            current?.abort();
            const controller = new AbortController();
            current = controller;
            return {
                signal: controller.signal,
                isCurrent: () => current === controller && !controller.signal.aborted,
            };
        },
        cancel() {
            current?.abort();
            current = undefined;
        },
    };
}

export function waitForRequest(milliseconds, signal) {
    return new Promise((resolve, reject) => {
        const cancel = () => {
            clearTimeout(timer);
            reject(new DOMException("Request canceled", "AbortError"));
        };
        const timer = setTimeout(() => {
            signal.removeEventListener("abort", cancel);
            resolve();
        }, milliseconds);
        if (signal.aborted) cancel();
        else signal.addEventListener("abort", cancel, { once: true });
    });
}
