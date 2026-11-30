import { useCallback, useState } from "react";
import api from "../services/api";
import { useAsyncResource } from "./useAsyncResource";
import { waitForRequest } from "../utils/requests";

export function useAdminList(endpoint) {
    const [filters, setFilters] = useState({ search: "", page: 1, page_size: 10, is_active: "" });
    const query = JSON.stringify(Object.fromEntries(Object.entries(filters)
        .filter(([, value]) => value !== "")));
    const loader = useCallback(async (signal) => {
        await waitForRequest(250, signal);
        const response = await api.get(endpoint, { params: JSON.parse(query), signal });
        return response.data;
    }, [endpoint, query]);
    const resource = useAsyncResource(loader, {
        items: [], total: 0, page: filters.page, page_size: filters.page_size, total_pages: 0,
    });
    const changeFilter = (key, value) => setFilters((previous) => ({
        ...previous, [key]: value, page: key === "page" ? value : 1,
    }));
    return { ...resource, filters, changeFilter };
}
