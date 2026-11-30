import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { getApiErrorMessage } from "../utils/apiErrors";
import "./Reviews.css";

function ReviewForm({ destinationId, review, onChanged }) {
    const [rating, setRating] = useState(review?.rating || 5);
    const [comment, setComment] = useState(review?.comment || "");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const pending = useRef(null);
    useEffect(() => () => pending.current?.abort(), []);

    async function submit(event, remove = false) {
        event.preventDefault();
        if (pending.current) return;
        const controller = new AbortController();
        pending.current = controller;
        setBusy(true);
        setError("");
        const path = `/destinations/${destinationId}/reviews/me`;
        try {
            if (remove) await api.delete(path, { signal: controller.signal });
            else await api.put(path, { rating, comment }, { signal: controller.signal });
            if (!controller.signal.aborted) await onChanged(remove ? "Đã xóa đánh giá của bạn." : "Đã lưu đánh giá của bạn.");
        } catch (err) {
            if (!controller.signal.aborted) setError(getApiErrorMessage(err, "Không thể lưu thay đổi. Vui lòng thử lại."));
        } finally {
            if (!controller.signal.aborted) { pending.current = null; setBusy(false); }
        }
    }

    return <form className="account-form review-form" onSubmit={submit}>
        <h3>{review ? "Đánh giá của bạn" : "Chia sẻ trải nghiệm của bạn"}</h3>
        {review && !review.is_active && <p role="status">Đánh giá này đã được quản trị viên ẩn. Chỉnh sửa sẽ không tự hiển thị lại.</p>}
        <fieldset disabled={busy} className="review-stars">
            <legend>Chấm điểm địa điểm</legend>
            {[1, 2, 3, 4, 5].map((value) => <label key={value}>
                <input type="radio" name="rating" value={value} checked={rating === value}
                    onChange={() => setRating(value)} />
                <span>{value} ★</span>
            </label>)}
        </fieldset>
        <label htmlFor="review-comment">Nhận xét (không bắt buộc)</label>
        <textarea id="review-comment" value={comment} maxLength={2000} rows={4}
            onChange={(e) => setComment(e.target.value)} disabled={busy}
            placeholder="Chia sẻ trải nghiệm, gợi ý và điều bạn yêu thích ở điểm đến này" />
        <span className="review-count">{comment.length}/2000 ký tự</span>
        <div className="review-actions">
            <button className="favorite-button" disabled={busy}>{busy ? "Đang xử lý..." : review ? "Cập nhật đánh giá" : "Gửi đánh giá"}</button>
            {review && <button className="favorite-button" type="button" disabled={busy}
                onClick={(event) => submit(event, true)}>Xóa đánh giá của tôi</button>}
        </div>
        {error && <p className="review-error" role="alert">{error}</p>}
    </form>;
}

function OwnReview({ destinationId, onChanged }) {
    const loader = useCallback(async (signal) => {
        const response = await api.get(`/destinations/${destinationId}/reviews/me`, { signal });
        return response.data;
    }, [destinationId]);
    const resource = useAsyncResource(loader, null);
    const [message, setMessage] = useState("");
    async function changed(message) {
        setMessage(message);
        await Promise.all([resource.reload(), onChanged()]);
    }
    return <div className="own-review">
        <p role="status">{message}</p>
        {resource.loading ? <p>Đang tải đánh giá của bạn...</p>
            : resource.error ? <div role="alert"><p>{resource.error}</p>
                <button className="favorite-button" onClick={() => resource.reload()}>Thử lại</button></div>
                : <ReviewForm destinationId={destinationId} review={resource.data} onChanged={changed} />}
    </div>;
}

export default function DestinationReviews({ destinationId }) {
    const { user, loading: authLoading } = useAuth();
    const [page, setPage] = useState(1);
    const loader = useCallback(async (signal) => {
        const response = await api.get(`/destinations/${destinationId}/reviews`, {
            params: { page, page_size: 5 }, signal,
        });
        return response.data;
    }, [destinationId, page]);
    const resource = useAsyncResource(loader, { items: [], total: 0, average_rating: null, page: 1, total_pages: 0 });
    const result = resource.data;

    return <section className="destination-reviews" aria-labelledby="reviews-title">
        <h2 id="reviews-title">Đánh giá từ du khách</h2>
        {!resource.loading && !resource.error && <p className="review-summary">
            {result.average_rating === null ? "Chưa có đánh giá. Hãy là người đầu tiên chia sẻ trải nghiệm!"
                : `${result.average_rating.toFixed(1)} / 5 ★ · ${result.total} đánh giá`}
        </p>}
        {authLoading ? <p>Đang tải tài khoản...</p> : user
            ? <OwnReview key={`${user.id}:${destinationId}`} destinationId={destinationId} onChanged={resource.reload} />
            : <p className="review-login"><Link to="/login">Đăng nhập</Link> để đánh giá địa điểm.</p>}
        <div aria-busy={resource.loading}>
            {resource.loading ? <p role="status">Đang tải đánh giá...</p>
                : resource.error ? <div role="alert"><p>{resource.error}</p>
                    <button className="favorite-button" onClick={() => resource.reload()}>Thử lại đánh giá</button></div>
                    : <>
                        <div className="review-list">
                            {result.items.map((review) => <article key={review.id} className="review-card">
                                <div className="review-card-heading"><h3>{review.author_name}</h3>
                                    <span aria-label={`${review.rating} trên 5 sao`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span></div>
                                <time dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString("vi-VN")}</time>
                                {review.comment && <p className="review-comment">{review.comment}</p>}
                            </article>)}
                        </div>
                        {result.total_pages > 1 && <nav className="favorites-pagination" aria-label="Phân trang đánh giá">
                            <button className="favorite-button" disabled={result.page <= 1} onClick={() => setPage(result.page - 1)}>Trang trước</button>
                            <span>Trang {result.page} / {result.total_pages}</span>
                            <button className="favorite-button" disabled={result.page >= result.total_pages} onClick={() => setPage(result.page + 1)}>Trang sau</button>
                        </nav>}
                    </>}
        </div>
    </section>;
}
