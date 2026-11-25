
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/forgot-password",
                {
                    email: email.trim()
                }
            );

            setMessage(response.data.message);

        } catch (err) {
            const detail = err.response?.data?.detail;

            if (Array.isArray(detail)) {
                setError("Email không hợp lệ. Vui lòng kiểm tra lại.");
            } else {
                setError(
                    detail || "Không thể gửi yêu cầu. Vui lòng thử lại."
                );
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-image">
                <div>
                    <h1>Khôi phục mật khẩu!</h1>
                    <p>
                        Đừng lo lắng, chúng tôi sẽ giúp bạn
                        quay lại hành trình khám phá Việt Nam.
                    </p>
                </div>
            </div>

            <div className="auth-form-container">
                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <Link to="/login" className="back-home">
                        ← Quay lại đăng nhập
                    </Link>

                    <h2>Quên mật khẩu?</h2>

                    <p>
                        Vui lòng nhập email bạn đã đăng ký.
                        Chúng tôi sẽ gửi liên kết giúp bạn
                        đặt lại mật khẩu.
                    </p>

                    {message && (
                        <div className="success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="error">
                            {error}
                        </div>
                    )}

                    <label>Địa chỉ Email</label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="Nhập email đã đăng ký"
                        disabled={loading}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Đang gửi..."
                            : "Gửi liên kết đặt lại mật khẩu"}
                    </button>

                    <p className="auth-switch">
                        Bạn đã nhớ mật khẩu?
                        <Link to="/login"> Đăng nhập ngay</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default ForgotPassword;
