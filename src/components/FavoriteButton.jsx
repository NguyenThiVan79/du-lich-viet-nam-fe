import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { getApiErrorMessage } from "../utils/apiErrors";
import api from "../services/api";
import "./Favorites.css";

function AuthenticatedFavoriteButton({ destinationId }) {
    const loader = useCallback(async (signal) => {
        const response = await api.get(`/favorites/${destinationId}`, { signal });
        return response.data;
    }, [destinationId]);
    const resource = useAsyncResource(loader, null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const pending = useRef(null);
    useEffect(() => () => pending.current?.abort(), []);

    async function toggle() {
        if (pending.current) return;
        const controller = new AbortController();
        pending.current = controller;
        setSaving(true);
        setError("");
        try {
            const path = `/favorites/${destinationId}`;
            if (resource.data.is_favorite) await api.delete(path, { signal: controller.signal });
            else await api.put(path, null, { signal: controller.signal });
            if (!controller.signal.aborted) await resource.reload();
        } catch (err) {
            if (!controller.signal.aborted) setError(getApiErrorMessage(err, "Không thể cập nhật yêu thích. Vui lòng thử lại."));
        } finally {
            if (!controller.signal.aborted) {
                pending.current = null;
                setSaving(false);
            }
        }
    }

    return <div className="favorite-control">
        {resource.error ? <div role="alert">
            <p>{resource.error}</p>
            <button className="favorite-button" onClick={() => resource.reload()}>Thử lại yêu thích</button>
        </div> : <button className="favorite-button" type="button"
            disabled={resource.loading || saving || !resource.data}
            aria-pressed={Boolean(resource.data?.is_favorite)} onClick={toggle}>
            {saving ? "Đang lưu..." : resource.loading ? "Đang tải yêu thích..."
                : resource.data?.is_favorite ? "♥ Đã lưu yêu thích — Bỏ lưu" : "♡ Lưu địa điểm"}
        </button>}
        {resource.data?.is_favorite && <Link to="/profile">Xem địa điểm đã lưu</Link>}
        {error && <p role="alert">{error}</p>}
    </div>;
}

export default function FavoriteButton({ destinationId }) {
    const { user, loading } = useAuth();
    if (loading) return <p role="status">Đang tải tài khoản...</p>;
    if (!user) return <p className="favorite-control"><Link to="/login">Đăng nhập để lưu địa điểm yêu thích</Link></p>;
    return <AuthenticatedFavoriteButton key={`${user.id}:${destinationId}`} destinationId={destinationId} />;
}
