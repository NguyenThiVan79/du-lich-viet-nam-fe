const positiveInteger = (value, fallback, maximum) => {
    if (!/^\d+$/.test(value || "")) return fallback;
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 && number <= maximum ? number : fallback;
};

export function readDestinationFilters(params, fixedCategoryId) {
    const pageSize = positiveInteger(params.get("page_size"), 8, 48);
    return {
        search: [...(params.get("search") || "").trim()].slice(0, 200).join(""),
        category_id: fixedCategoryId || positiveInteger(params.get("category_id"), "", 2147483647),
        province_id: positiveInteger(params.get("province_id"), "", 2147483647),
        is_featured: ["true", "false"].includes(params.get("is_featured")) ? params.get("is_featured") : "",
        page: positiveInteger(params.get("page"), 1, 1000000),
        page_size: [8, 12, 24, 48].includes(pageSize) ? pageSize : 8,
    };
}

export function destinationSearchParams(filters, omitCategory = false) {
    const params = new URLSearchParams();
    for (const key of ["search", "category_id", "province_id", "is_featured"]) {
        if (key === "category_id" && omitCategory) continue;
        if (filters[key] !== "" && filters[key] != null) params.set(key, String(filters[key]));
    }
    if (filters.page > 1) params.set("page", String(filters.page));
    if (filters.page_size !== 8) params.set("page_size", String(filters.page_size));
    return params;
}

export function paginationItems(page, totalPages) {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
    const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
        .filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
    const items = [];
    for (const value of pages) {
        const previous = items.at(-1);
        if (previous && value - previous === 2) items.push(previous + 1);
        else if (previous && value - previous > 2) items.push(null);
        items.push(value);
    }
    return items;
}
