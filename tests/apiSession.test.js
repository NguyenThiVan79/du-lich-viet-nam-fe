import assert from "node:assert/strict";
import test from "node:test";
import api from "../src/services/api.js";
import { advanceAuthVersion, subscribeAuthExpiry } from "../src/services/authEvents.js";

test("401 invalidates only the current authenticated request version", async () => {
    const original = globalThis.localStorage;
    globalThis.localStorage = { getItem: () => "same-token" };
    let expirations = 0;
    const unsubscribe = subscribeAuthExpiry(() => { expirations += 1; });
    try {
        let rejectOld;
        const oldRequest = api.get("/test", { adapter: (config) => new Promise((_yes, no) => {
            rejectOld = () => no({ response: { status: 401 }, config });
        }) });
        const oldResult = assert.rejects(oldRequest);
        await new Promise((resolve) => setImmediate(resolve));
        advanceAuthVersion();
        rejectOld();
        await oldResult;
        assert.equal(expirations, 0);

        const reject = async (config) => { throw { response: { status: 401 }, config }; };
        await assert.rejects(api.get("/test", { adapter: reject }));
        assert.equal(expirations, 1);
        await assert.rejects(api.post("/auth/login", {}, { skipAuth: true, adapter: reject }));
        assert.equal(expirations, 1);
    } finally {
        unsubscribe();
        globalThis.localStorage = original;
    }
});
