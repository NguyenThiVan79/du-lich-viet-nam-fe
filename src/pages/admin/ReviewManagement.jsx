import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAsyncResource } from "../../hooks/useAsyncResource";
import { getApiErrorMessage } from "../../utils/apiErrors";
import "../../components/Favorites.css";
import "../../components/Reviews.css";

export default function ReviewManagement() {
    const [filter, setFilter] = useState("");
    const [page, setPage] = useState(1);
    const [busy, setBusy] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const pending = useRef(null);
    useEffect(() => () => pending.current?.abort(), []);
    const loader = useCallback(async (signal) => {
        const response = await api.get("/admin/reviews", {
            params: { page, page_size: 10, ...(filter === "" ? {} : { is_active: filter }) }, signal,
        });
        return response.data;
    }, [filter, page]);
    const resource = useAsyncResource(loader, { items: [], total: 0, page: 1, total_pages: 0 });

    async function toggle(review) {
        if (pending.current) return;
        const controller = new AbortController();
        pending.current = controller;
        setBusy(review.id);
        setError("");
        setMessage("");
        try {
            await api.patch(`/admin/reviews/${review.id}/status`, { is_active: !review.is_active }, { signal: controller.signal });
            if (!controller.signal.aborted) {
                setMessage(review.is_active ? "Đã ẩn đánh giá." : "Đã hiển thị lại đánh giá.");
                await resource.reload();
            }
        } catch (err) {
            if (!controller.signal.aborted) setError(getApiErrorMessage(err, "Không thể thay đổi trạng thái đánh giá."));
        } finally {
            if (!controller.signal.aborted) { pending.current = null; setBusy(null); }
        }
    }

    const result = resource.data;
    return <main className="review-management">
        <Link to="/admin">Quay lại quản trị</Link>
        <h1>Quản lý đánh giá</h1>
        <p>Xem nhận xét của du khách, ẩn hoặc hiển thị lại đánh giá.</p>
        <div className="review-filter">
            <label htmlFor="review-status-filter">Trạng thái</label>
            <select id="review-status-filter" value={filter} disabled={busy !== null}
                onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
                <option value="">Tất cả</option><option value="true">Đang hiển thị</option><option value="false">Đã ẩn</option>
            </select>
            {!resource.loading && !resource.error && <span>{result.total} đánh giá</span>}
        </div>
        <p role="status">{message}</p>
        {error && <p className="review-error" role="alert">{error}</p>}
        {resource.loading ? <p role="status">Đang tải đánh giá...</p>
            : resource.error ? <div role="alert"><p>{resource.error}</p>
                <button className="favorite-button" onClick={() => resource.reload()}>Thử lại</button></div>
                : result.items.length === 0 ? <p>Không có đánh giá phù hợp.</p> : <>
                    <div className="review-list">{result.items.map((review) => <article className="review-card" key={review.id}>
                        <div className="review-card-heading"><h2>{review.destination_name}</h2><span>{review.rating} / 5 ★</span></div>
                        <p>{review.author_name} · <time dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString("vi-VN")}</time></p>
                        {review.comment && <p className="review-comment">{review.comment}</p>}
                        <p className="review-moderation-state">{review.is_active ? "Đang hiển thị" : "Đã ẩn"}</p>
                        <div className="review-actions">
                            <button className="favorite-button" disabled={busy !== null} onClick={() => toggle(review)}>
                                {busy === review.id ? "Đang xử lý..." : review.is_active ? "Ẩn đánh giá" : "Hiển thị lại"}
                            </button>
                            <Link className="favorite-button" to={`/destinations/${encodeURIComponent(review.destination_slug)}`}>Xem địa điểm</Link>
                        </div>
                    </article>)}</div>
                    {result.total_pages > 1 && <nav className="favorites-pagination" aria-label="Phân trang quản lý đánh giá">
                        <button className="favorite-button" disabled={result.page <= 1 || busy !== null} onClick={() => setPage(result.page - 1)}>Trang trước</button>
                        <span>Trang {result.page} / {result.total_pages}</span>
                        <button className="favorite-button" disabled={result.page >= result.total_pages || busy !== null} onClick={() => setPage(result.page + 1)}>Trang sau</button>
                    </nav>}
                </>}
    </main>;
}
