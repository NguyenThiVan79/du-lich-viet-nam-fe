import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import { readDestinationFilters, destinationSearchParams } from "../utils/destinationFilters";
import { useAsyncResource } from "./useAsyncResource";

export function useDestinationSearch(fixedCategoryId) {
    const [params, setParams] = useSearchParams();
    const filters = readDestinationFilters(params, fixedCategoryId);
    const query = destinationSearchParams(filters).toString();
    const loader = useCallback(async (signal) => {
        const response = await api.get("/search/destinations", {
            params: Object.fromEntries(new URLSearchParams(query)), signal,
        });
        return response.data;
    }, [query]);
    const resource = useAsyncResource(loader, {
        items: [], total: 0, page: filters.page, page_size: filters.page_size, total_pages: 0,
    });

    useEffect(() => {
        if (!resource.loading && !resource.error && resource.data.page !== filters.page) {
            const actual = new URLSearchParams(query);
            if (resource.data.page === 1) actual.delete("page");
            else actual.set("page", String(resource.data.page));
            if (fixedCategoryId) actual.delete("category_id");
            setParams(actual, { replace: true });
        }
    }, [resource.loading, resource.error, resource.data.page, filters.page, query, fixedCategoryId, setParams]);

    const update = (values) => {
        const next = readDestinationFilters(new URLSearchParams({ ...filters, ...values }), fixedCategoryId);
        setParams(destinationSearchParams(next, Boolean(fixedCategoryId)));
        document.getElementById(fixedCategoryId ? "category-destinations-title" : "destinations")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return {
        ...resource, filters, query,
        search: (values) => update({ ...values, page: 1 }),
        setPage: (page) => update({ page }),
        setPageSize: (page_size) => update({ page_size, page: 1 }),
        clear: () => update({ search: "", category_id: "", province_id: "", is_featured: "", page: 1 }),
        hasFilters: Boolean(filters.search || (!fixedCategoryId && filters.category_id) || filters.province_id || filters.is_featured),
    };
}
