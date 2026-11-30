import { paginationItems } from "../utils/destinationFilters";
import "./AdminPagination.css";

export function AdminFilters({ filters, onChange, disabled, placeholder, fields = [] }) {
    return <div className="admin-list-filters">
        <input type="search" aria-label="Tìm kiếm danh sách" maxLength={200} placeholder={placeholder}
            value={filters.search} onChange={(e) => onChange("search", e.target.value)} disabled={disabled} />
        <label>Trạng thái
            <select value={filters.is_active} onChange={(e) => onChange("is_active", e.target.value)} disabled={disabled}>
                <option value="">Tất cả</option><option value="true">Hoạt động</option><option value="false">Đã ẩn / khóa</option>
            </select>
        </label>
        {fields.map((field) => <label key={field.key}>{field.label}
            <select value={filters[field.key] || ""} onChange={(e) => onChange(field.key, e.target.value)} disabled={disabled}>
                <option value="">Tất cả</option>
                {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
        </label>)}
    </div>;
}

export default function AdminPagination({ result, loading, disabled, onChange }) {
    const blocked = loading || disabled;
    const first = result.total ? (result.page - 1) * result.page_size + 1 : 0;
    const last = Math.min(result.page * result.page_size, result.total);
    return <div className="admin-pagination">
        <p role="status">{loading ? "Đang tải danh sách..." : `Hiển thị ${first}–${last} / ${result.total} bản ghi`}</p>
        <label>Số dòng/trang
            <select value={result.page_size} disabled={blocked} onChange={(e) => onChange("page_size", Number(e.target.value))}>
                {[10, 20, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
        </label>
        {result.total_pages > 1 && <nav aria-label="Phân trang danh sách quản trị">
            <button type="button" disabled={blocked || result.page <= 1} onClick={() => onChange("page", result.page - 1)}>Trước</button>
            {paginationItems(result.page, result.total_pages).map((page, index) => page === null
                ? <span key={`gap-${index}`} aria-hidden="true">…</span>
                : <button type="button" key={page} disabled={blocked} aria-label={`Trang ${page}`}
                    aria-current={page === result.page ? "page" : undefined}
                    onClick={() => { if (page !== result.page) onChange("page", page); }}>{page}</button>)}
            <button type="button" disabled={blocked || result.page >= result.total_pages} onClick={() => onChange("page", result.page + 1)}>Sau</button>
        </nav>}
    </div>;
}
