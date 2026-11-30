import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../utils/apiErrors";
import "./Reviews.css";

export default function ProfileEditor({ user }) {
    const { updateProfile } = useAuth();
    const [editing, setEditing] = useState(false);
    const [fullName, setFullName] = useState(user.full_name);
    const [username, setUsername] = useState(user.username);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const mounted = useRef(false);
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

    function startEditing() {
        setFullName(user.full_name);
        setUsername(user.username);
        setMessage("");
        setError("");
        setEditing(true);
    }

    async function save(event) {
        event.preventDefault();
        if (saving) return;
        setError("");
        setMessage("");
        if (fullName.trim().length < 2 || username.trim().length < 3) {
            setError("Họ tên cần ít nhất 2 ký tự, tên đăng nhập cần ít nhất 3 ký tự.");
            return;
        }
        setSaving(true);
        try {
            await updateProfile({ full_name: fullName.trim(), username: username.trim() });
            if (mounted.current) { setEditing(false); setMessage("Đã cập nhật hồ sơ cá nhân."); }
        } catch (err) {
            if (mounted.current && err.name !== "AbortError") setError(getApiErrorMessage(err, "Không thể cập nhật hồ sơ. Vui lòng thử lại."));
        } finally {
            if (mounted.current) setSaving(false);
        }
    }

    return <div>
        <div className="avatar">{user.full_name?.charAt(0).toUpperCase()}</div>
        <h2>Thông tin tài khoản</h2>
        <p><strong>Email:</strong> {user.email}</p>
        {editing ? <form className="account-form" onSubmit={save}>
            <label htmlFor="profile-name">Họ tên</label>
            <input id="profile-name" autoComplete="name" required minLength={2} maxLength={100}
                value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={saving} />
            <label htmlFor="profile-username">Tên đăng nhập</label>
            <input id="profile-username" autoComplete="username" required minLength={3} maxLength={50}
                value={username} onChange={(e) => setUsername(e.target.value)} disabled={saving} />
            <div className="review-actions">
                <button className="favorite-button" disabled={saving}>{saving ? "Đang lưu..." : "Lưu thay đổi"}</button>
                <button className="favorite-button" type="button" disabled={saving}
                    onClick={() => { setEditing(false); setError(""); }}>Hủy</button>
            </div>
        </form> : <>
            <p><strong>Họ tên:</strong> {user.full_name}</p>
            <p><strong>Tên đăng nhập:</strong> {user.username}</p>
            <button className="favorite-button" onClick={startEditing}>Chỉnh sửa hồ sơ</button>
        </>}
        {error && <p className="review-error" role="alert">{error}</p>}
        <p role="status">{message}</p>
    </div>;
}
