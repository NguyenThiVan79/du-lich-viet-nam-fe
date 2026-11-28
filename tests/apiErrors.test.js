import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getApiErrorMessage } from "../src/utils/apiErrors.js";

const apiError = (detail) => ({ response: { data: { detail } } });

test("preserves account conflict and authentication messages", () => {
    for (const message of [
        "Email hoặc tên đăng nhập đã tồn tại",
        "Email hoặc mật khẩu không chính xác",
        "Tài khoản đã bị khóa",
    ]) {
        assert.equal(getApiErrorMessage(apiError(message)), message);
    }
});

test("converts validation arrays into Vietnamese text that React can render", () => {
    const message = getApiErrorMessage(apiError([
        {
            loc: ["body", "full_name"], type: "string_too_short",
            msg: "String should have at least 2 characters", ctx: { min_length: 2 },
        },
        { loc: ["body", "email"], type: "value_error", msg: "Invalid email" },
    ]));
    assert.equal(message, "Họ tên phải có ít nhất 2 ký tự. Email không hợp lệ.");
    assert.equal(
        renderToStaticMarkup(React.createElement("div", { className: "error" }, message)),
        '<div class="error">Họ tên phải có ít nhất 2 ký tự. Email không hợp lệ.</div>',
    );
});

test("handles required fields and both Pydantic length error formats", () => {
    assert.equal(getApiErrorMessage(apiError([
        { loc: ["body", "username"], type: "missing" },
        { loc: ["body", "password"], type: "string_too_long", ctx: { max_length: 128 } },
        { loc: ["body", "email"], type: "too_long", ctx: { max_length: 150 } },
    ])), "Tên đăng nhập không được để trống. Mật khẩu không được vượt quá 128 ký tự. Email không được vượt quá 150 ký tự.");
});

test("uses a safe fallback for network failures and malformed payloads", () => {
    for (const error of [
        undefined, null, new Error("Network Error"), apiError(" "), apiError({}),
        apiError([]), apiError([null, 1, "bad", { msg: {} }, { loc: [{}] }]),
    ]) {
        assert.equal(getApiErrorMessage(error, "Vui lòng thử lại."), "Vui lòng thử lại.");
    }
});

test("preserves model-level password mismatch messages without exposing input", () => {
    const message = getApiErrorMessage(apiError([
        {
            loc: ["body"], type: "value_error",
            msg: "Value error, Mật khẩu xác nhận không khớp",
            input: { new_password: "secret-password" },
        },
    ]));
    assert.equal(message, "Mật khẩu xác nhận không khớp");
    assert.ok(!message.includes("secret-password"));
});

test("deduplicates messages and ignores inherited field-name properties", () => {
    const issue = { loc: ["body", "email"], type: "value_error" };
    assert.equal(getApiErrorMessage(apiError([issue, issue])), "Email không hợp lệ.");
    assert.equal(getApiErrorMessage(apiError([
        { loc: ["body", "toString"], msg: "Yêu cầu không hợp lệ." },
    ])), "Yêu cầu không hợp lệ.");
});
