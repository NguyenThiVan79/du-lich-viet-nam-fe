import { useState } from "react";
import { paginationItems } from "../utils/destinationFilters";
import "./DestinationSearch.css";

export function DestinationFilters({ filters, categories = [], provinces = [], optionsLoading, onSearch, fixedCategory = false }) {
    const [draft, setDraft] = useState(filters);
    const change = (event) => setDraft((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    return (
        <form className={`search-section destination-search${fixedCategory ? " destination-search-category" : ""}`}
            role="search" onSubmit={(event) => { event.preventDefault(); onSearch(draft); }}>
            <label className="destination-search-keyword">
                <span>Địa điểm</span>
                <input type="search" name="search" maxLength={200}
                    placeholder="Tên địa điểm, địa chỉ, tỉnh thành..."
                    value={draft.search} onChange={change} />
            </label>
            {!fixedCategory && (
                <label>
                    <span>Danh mục</span>
                    <select name="category_id" value={draft.category_id} onChange={change} disabled={optionsLoading}>
                        <option value="">Tất cả danh mục</option>
                        {draft.category_id && !categories.some((item) => String(item.id) === String(draft.category_id))
                            && <option value={draft.category_id}>Danh mục không khả dụng</option>}
                        {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
                    </select>
                </label>
            )}
            <label>
                <span>Tỉnh / Thành phố</span>
                <select name="province_id" value={draft.province_id} onChange={change} disabled={optionsLoading}>
                    <option value="">Tất cả tỉnh thành</option>
                    {draft.province_id && !provinces.some((item) => String(item.id) === String(draft.province_id))
                        && <option value={draft.province_id}>Tỉnh thành không khả dụng</option>}
                    {provinces.map((province) => <option value={province.id} key={province.id}>{province.name}</option>)}
                </select>
            </label>
            <label>
                <span>Loại địa điểm</span>
                <select name="is_featured" value={draft.is_featured} onChange={change}>
                    <option value="">Tất cả địa điểm</option>
                    <option value="true">Địa điểm nổi bật</option>
                    <option value="false">Địa điểm khác</option>
                </select>
            </label>
            <button type="submit">Tìm kiếm</button>
        </form>
    );
}

export function DestinationResultSummary({ result, loading, hasFilters, onClear, onPageSize }) {
    const first = result.total ? (result.page - 1) * result.page_size + 1 : 0;
    const last = Math.min(result.page * result.page_size, result.total);
    return (
        <div className="destination-result-toolbar">
            <p role="status" aria-live="polite">
                {loading ? "Đang tìm địa điểm..." : `Hiển thị ${first}–${last} trong ${result.total} địa điểm`}
            </p>
            <div className="destination-result-actions">
                {hasFilters && <button type="button" className="destination-clear" onClick={onClear}>Xóa bộ lọc</button>}
                <label>Số địa điểm/trang
                    <select value={result.page_size} onChange={(event) => onPageSize(event.target.value)}>
                        {[8, 12, 24, 48].map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                </label>
            </div>
        </div>
    );
}

export function DestinationPagination({ result, onPage }) {
    if (result.total_pages <= 1) return null;
    return (
        <nav className="destination-pagination" aria-label="Phân trang địa điểm">
            <button type="button" disabled={result.page <= 1} onClick={() => onPage(result.page - 1)}>← Trước</button>
            {paginationItems(result.page, result.total_pages).map((page, index) => page === null ? (
                <span key={`gap-${index}`} aria-hidden="true">…</span>
            ) : (
                <button type="button" key={page} aria-label={`Trang ${page}`}
                    aria-current={result.page === page ? "page" : undefined}
                    onClick={() => { if (page !== result.page) onPage(page); }}>{page}</button>
            ))}
            <button type="button" disabled={result.page >= result.total_pages} onClick={() => onPage(result.page + 1)}>Sau →</button>
        </nav>
    );
}
