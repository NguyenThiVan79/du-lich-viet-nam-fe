import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../utils/apiErrors";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email.trim(), password);
            navigate("/");
        } catch (err) {
            setError(getApiErrorMessage(err, "Đăng nhập thất bại"));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-image">
                <div>
                    <h1>Chào mừng trở lại!</h1>
                    <p>
                        Đăng nhập để tiếp tục khám phá
                        vẻ đẹp Việt Nam.
                    </p>
                </div>
            </div>

            <div className="auth-form-container">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <Link to="/" className="back-home">
                        ← Về trang chủ
                    </Link>

                    <h2>Đăng nhập</h2>
                    <p>Chào mừng bạn đến với Du Lịch Việt Nam.</p>

                    {error && <div className="error">{error}</div>}
                    {location.state?.passwordChanged && <p role="status">
                        Đổi mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.
                    </p>}

                    <label htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        autoComplete="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        maxLength={150}
                        placeholder="Nhập email"
                    />


                    <div className="password-label-row">
                        <label htmlFor="login-password">Mật khẩu</label>

                        <Link
                            to="/forgot-password"
                            className="forgot-password-link"
                        >
                            Quên mật khẩu?
                        </Link>
                    </div>

                    <input
                        id="login-password"
                        autoComplete="current-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Nhập mật khẩu"
                    />

                    <button disabled={loading}>
                        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                    </button>

                    <p className="auth-switch">
                        Chưa có tài khoản?
                        <Link to="/register"> Đăng ký ngay</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Login;
