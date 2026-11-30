import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { getApiErrorMessage } from "../utils/apiErrors";
import "./Favorites.css";
import TravelImage from "./TravelImage";

export default function FavoriteList() {
    const [page, setPage] = useState(1);
    const loader = useCallback(async (signal) => {
        const response = await api.get("/favorites", { params: { page, page_size: 8 }, signal });
        return response.data;
    }, [page]);
    const resource = useAsyncResource(loader, { items: [], total: 0, page: 1, total_pages: 0 });
    const [removing, setRemoving] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const pending = useRef(null);
    useEffect(() => () => pending.current?.abort(), []);

    async function remove(place) {
        if (pending.current) return;
        const controller = new AbortController();
        pending.current = controller;
        setRemoving(place.id);
        setError("");
        setMessage("");
        try {
            await api.delete(`/favorites/${place.id}`, { signal: controller.signal });
            if (!controller.signal.aborted) {
                setMessage(`Đã bỏ lưu ${place.name}.`);
                await resource.reload();
            }
        } catch (err) {
            if (!controller.signal.aborted) setError(getApiErrorMessage(err, "Không thể bỏ lưu địa điểm. Vui lòng thử lại."));
        } finally {
            if (!controller.signal.aborted) {
                pending.current = null;
                setRemoving(null);
            }
        }
    }

    const result = resource.data;
    return <section className="profile-favorites" aria-labelledby="favorites-title" aria-busy={resource.loading}>
        <div className="favorites-heading">
            <h2 id="favorites-title">Địa điểm yêu thích</h2>
            {!resource.loading && !resource.error && <span>{result.total} địa điểm</span>}
        </div>
        <p className="favorites-message" role="status">{message}</p>
        {error && <p className="favorites-error" role="alert">{error}</p>}
        {resource.loading ? <p role="status">Đang tải địa điểm đã lưu...</p>
            : resource.error ? <div role="alert"><p>{resource.error}</p>
                <button className="favorite-button" onClick={() => resource.reload()}>Thử lại</button></div>
                : result.items.length === 0 ? <div className="favorites-empty">
                    <p>Bạn chưa có địa điểm yêu thích đang hiển thị.</p>
                    <p>Lưu những điểm đến bạn quan tâm để xem lại tại đây.</p>
                    <Link className="btn-primary" to="/">Khám phá địa điểm</Link>
                </div> : <>
                    <div className="favorites-grid">
                        {result.items.map((place) => <article className="favorite-card" key={place.id}>
                            <Link to={`/destinations/${encodeURIComponent(place.slug)}`} className="favorite-cover">
                                <TravelImage src={place.image} alt={place.name} loading="lazy" />
                            </Link>
                            <div className="favorite-card-body">
                                <p>{place.province.name} · {place.category.name}</p>
                                <h3><Link to={`/destinations/${encodeURIComponent(place.slug)}`}>{place.name}</Link></h3>
                                {place.description && <p className="favorite-description">{place.description}</p>}
                                <button className="favorite-button" disabled={removing !== null} onClick={() => remove(place)}
                                    aria-label={`Bỏ lưu ${place.name}`}>
                                    {removing === place.id ? "Đang bỏ lưu..." : "Bỏ lưu"}
                                </button>
                            </div>
                        </article>)}
                    </div>
                    {result.total_pages > 1 && <nav className="favorites-pagination" aria-label="Phân trang địa điểm yêu thích">
                        <button className="favorite-button" disabled={result.page <= 1 || removing !== null}
                            onClick={() => setPage(result.page - 1)}>Trang trước</button>
                        <span>Trang {result.page} / {result.total_pages}</span>
                        <button className="favorite-button" disabled={result.page >= result.total_pages || removing !== null}
                            onClick={() => setPage(result.page + 1)}>Trang sau</button>
                    </nav>}
                </>}
        <p className="favorites-note">Địa điểm bị ẩn sẽ tạm thời không xuất hiện trong danh sách.</p>
    </section>;
}
