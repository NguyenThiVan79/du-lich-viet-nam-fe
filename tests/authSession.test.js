import assert from "node:assert/strict";
import test from "node:test";
import { createAuthSession } from "../src/services/authSession.js";
import { createRequestController, waitForRequest } from "../src/utils/requests.js";

function storage(token = "old-token") {
    const values = new Map(token ? [["access_token", token]] : []);
    return {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
        removeItem: (key) => values.delete(key),
    };
}
function deferred() {
    let resolve, reject;
    const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
    return { promise, resolve, reject };
}

test("late account response cannot restore a logged-out user", async () => {
    const response = deferred(), local = storage();
    const session = createAuthSession({ get: () => response.promise }, local);
    const loading = session.loadUser();
    session.logout();
    response.resolve({ data: { id: 1 } });
    await loading;
    assert.deepEqual(session.getSnapshot(), { user: null, loading: false });
    assert.equal(local.getItem("access_token"), null);
});

test("network failures preserve the token and allow a later retry", async () => {
    let failed = true;
    const local = storage();
    const session = createAuthSession({ get: async () => {
        if (failed) throw new Error("Network unavailable");
        return { data: { id: 1 } };
    } }, local);
    await session.loadUser();
    assert.equal(local.getItem("access_token"), "old-token");
    assert.equal(session.getSnapshot().loading, false);
    failed = false;
    await session.loadUser();
    assert.equal(session.getSnapshot().user.id, 1);
});

test("expired credentials clear the current session", async () => {
    const local = storage();
    const session = createAuthSession({ get: async () => {
        throw { response: { status: 401 } };
    } }, local);
    await session.loadUser();
    assert.equal(local.getItem("access_token"), null);
    assert.deepEqual(session.getSnapshot(), { user: null, loading: false });
});

test("a late failure from an old session cannot erase a new login", async () => {
    const old = deferred(), local = storage();
    const session = createAuthSession({
        get: () => old.promise,
        post: async () => ({ data: { access_token: "new-token", user: { id: 2 } } }),
    }, local);
    const loading = session.loadUser();
    await session.login("test@example.com", "password");
    old.reject({ response: { status: 401 } });
    await loading;
    assert.equal(local.getItem("access_token"), "new-token");
    assert.equal(session.getSnapshot().user.id, 2);
});

test("concurrent account loads share one pending request", async () => {
    const response = deferred();
    let calls = 0;
    const session = createAuthSession({ get: () => { calls += 1; return response.promise; } }, storage());
    const first = session.loadUser(), second = session.loadUser();
    assert.equal(first, second);
    assert.equal(calls, 1);
    response.resolve({ data: { id: 1 } });
    await first;
});

test("a login response received after logout is canceled", async () => {
    const response = deferred(), local = storage(null);
    const session = createAuthSession({ post: () => response.promise }, local);
    const login = session.login("test@example.com", "password");
    session.logout();
    response.resolve({ data: { access_token: "new-token", user: { id: 2 } } });
    await assert.rejects(login, { name: "AbortError" });
    assert.equal(local.getItem("access_token"), null);
});

test("only the latest list request can publish, including after cancellation", () => {
    const requests = createRequestController();
    const first = requests.start(), latest = requests.start();
    assert.equal(first.signal.aborted, true);
    assert.equal(first.isCurrent(), false);
    assert.equal(latest.isCurrent(), true);
    requests.cancel();
    assert.equal(latest.isCurrent(), false);
});

test("superseded debounce waits cancel without making a request", async () => {
    const requests = createRequestController();
    const first = requests.start();
    const wait = waitForRequest(1000, first.signal);
    requests.start();
    await assert.rejects(wait, { name: "AbortError" });
    requests.cancel();
});
