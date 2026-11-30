import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../utils/apiErrors";
import "./Reviews.css";

export default function ChangePassword() {
    const { changePassword } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const mounted = useRef(false);
    const submitting = useRef(false);
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

    function clear() {
        setCurrentPassword(""); setNewPassword(""); setConfirmation("");
        setShowPasswords(false); setError("");
    }

    async function submit(event) {
        event.preventDefault();
        if (submitting.current) return;
        setError("");
        if (newPassword.length < 8 || newPassword.length > 128) {
            setError("Mật khẩu mới phải có từ 8 đến 128 ký tự."); return;
        }
        if (newPassword !== confirmation) { setError("Mật khẩu xác nhận không khớp."); return; }
        if (newPassword === currentPassword) { setError("Mật khẩu mới phải khác mật khẩu hiện tại."); return; }
        submitting.current = true;
        setSaving(true);
        try {
            const result = await changePassword({
                current_password: currentPassword, new_password: newPassword, confirm_password: confirmation,
            });
            navigate("/login", { replace: true, state: { passwordChanged: true, message: result.message } });
        } catch (err) {
            if (mounted.current && err.name !== "AbortError" && err.code !== "ERR_CANCELED") {
                setError(getApiErrorMessage(err, "Không thể đổi mật khẩu. Vui lòng thử lại."));
            }
        } finally {
            submitting.current = false;
            if (mounted.current) setSaving(false);
        }
    }

    return <section className="change-password" aria-labelledby="change-password-title">
        <h3 id="change-password-title">Bảo mật tài khoản</h3>
        {!open ? <button className="favorite-button" onClick={() => { clear(); setOpen(true); }}>Đổi mật khẩu</button>
            : <form className="account-form" onSubmit={submit}>
                <p>Nhập mật khẩu hiện tại để đổi mật khẩu. Không cần xác thực qua email.</p>
                <label htmlFor="current-password">Mật khẩu hiện tại</label>
                <input id="current-password" type={showPasswords ? "text" : "password"}
                    autoComplete="current-password" required maxLength={128} value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)} disabled={saving} />
                <label htmlFor="new-password">Mật khẩu mới</label>
                <input id="new-password" type={showPasswords ? "text" : "password"}
                    autoComplete="new-password" required minLength={8} maxLength={128} value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)} disabled={saving} aria-describedby="password-rules" />
                <span id="password-rules" className="review-count">Từ 8–128 ký tự, khác mật khẩu hiện tại.</span>
                <label htmlFor="confirm-new-password">Xác nhận mật khẩu mới</label>
                <input id="confirm-new-password" type={showPasswords ? "text" : "password"}
                    autoComplete="new-password" required minLength={8} maxLength={128} value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)} disabled={saving} />
                <button type="button" className="favorite-button" aria-pressed={showPasswords}
                    onClick={() => setShowPasswords(!showPasswords)} disabled={saving}>
                    {showPasswords ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                </button>
                <p className="review-count">Sau khi đổi, bạn sẽ đăng nhập lại bằng mật khẩu mới.</p>
                {error && <p className="review-error" role="alert">{error}</p>}
                <div className="review-actions">
                    <button className="favorite-button" disabled={saving}>{saving ? "Đang đổi..." : "Lưu mật khẩu mới"}</button>
                    <button className="favorite-button" type="button" disabled={saving}
                        onClick={() => { clear(); setOpen(false); }}>Hủy</button>
                </div>
            </form>}
    </section>;
}
