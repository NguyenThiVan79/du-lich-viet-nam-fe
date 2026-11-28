import assert from "node:assert/strict";
import test from "node:test";
import { readDestinationFilters, destinationSearchParams, paginationItems } from "../src/utils/destinationFilters.js";

test("search filters roundtrip through URL parameters without losing selections", () => {
    const filters = readDestinationFilters(new URLSearchParams("search=+Hạ+Long+&category_id=2&province_id=3&is_featured=false&page=2&page_size=12"));
    assert.equal(filters.search, "Hạ Long");
    assert.equal(filters.is_featured, "false");
    assert.deepEqual(readDestinationFilters(destinationSearchParams(filters)), filters);
});

test("malformed and excessive query parameters use safe defaults", () => {
    const filters = readDestinationFilters(new URLSearchParams("page=-1&page_size=999&category_id=bad&province_id=99999999999999&is_featured=maybe"));
    assert.deepEqual(filters, {search: "", category_id: "", province_id: "", is_featured: "", page: 1, page_size: 8});
    assert.equal(readDestinationFilters(new URLSearchParams("page_size=3")).page_size, 8);
    assert.equal([...readDestinationFilters(new URLSearchParams({search: "🙂".repeat(201)})).search].length, 200);
});

test("category detail keeps its own category even when URL requests a different one", () => {
    const filters = readDestinationFilters(new URLSearchParams("category_id=999&province_id=2&page=3"), 7);
    assert.equal(filters.category_id, 7);
    assert.equal(destinationSearchParams(filters, true).has("category_id"), false);
    assert.equal(destinationSearchParams({...filters, page: 1}, true).get("province_id"), "2");
});

test("pagination handles empty, short and long result sets", () => {
    assert.deepEqual(paginationItems(1, 0), []);
    assert.deepEqual(paginationItems(2, 3), [1, 2, 3]);
    assert.deepEqual(paginationItems(5, 20), [1, null, 4, 5, 6, null, 20]);
    assert.deepEqual(paginationItems(1, 20), [1, 2, null, 20]);
    assert.deepEqual(paginationItems(20, 20), [1, null, 19, 20]);
});
