
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { getApiErrorMessage } from "../utils/apiErrors";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        setError("");
        setMessage("");

        if (newPassword.length < 8) {
            setError("Mật khẩu phải có ít nhất 8 ký tự.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Mật khẩu xác nhận không khớp.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/auth/reset-password", {
                token: token,
                new_password: newPassword,
                confirm_password: confirmPassword,
            });

            setMessage(
                response.data.message ||
                "Đặt lại mật khẩu thành công!"
            );

            setNewPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                navigate("/login");
            }, 2000);

        } catch (err) {
            setError(getApiErrorMessage(
                err,
                "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn."
            ));
        } finally {
            setLoading(false);
        }
    }

    if (!token) {
        return (
            <div className="auth-page">
                <div className="auth-image">
                    <div>
                        <h1>Khôi phục mật khẩu!</h1>
                        <p>
                            Hãy sử dụng liên kết được gửi
                            đến email của bạn.
                        </p>
                    </div>
                </div>

                <div className="auth-form-container">
                    <div className="auth-form">
                        <h2>Liên kết không hợp lệ</h2>
                        <p>
                            Không tìm thấy token đặt lại mật khẩu.
                            Vui lòng yêu cầu gửi lại email.
                        </p>

                        <Link to="/forgot-password">
                            Yêu cầu đặt lại mật khẩu
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-image">
                <div>
                    <h1>Đặt mật khẩu mới!</h1>
                    <p>
                        Hãy tạo mật khẩu mới để tiếp tục
                        khám phá vẻ đẹp Việt Nam.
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

                    <h2>Đặt lại mật khẩu</h2>

                    <p>
                        Vui lòng nhập mật khẩu mới
                        và xác nhận mật khẩu.
                    </p>

                    {error && (
                        <div className="error">
                            {typeof error === "string"
                                ? error
                                : "Yêu cầu không hợp lệ. Vui lòng kiểm tra lại."}
                        </div>
                    )}

                    {message && (
                        <div className="success">
                            {message}
                        </div>
                    )}

                    <label htmlFor="reset-password">Mật khẩu mới</label>
                    <input
                        id="reset-password"
                        autoComplete="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) =>
                            setNewPassword(e.target.value)
                        }
                        required
                        minLength={8}
                        maxLength={128}
                        placeholder="Nhập mật khẩu mới"
                        disabled={loading}
                    />

                    <label htmlFor="reset-confirm-password">Nhập lại mật khẩu mới</label>
                    <input
                        id="reset-confirm-password"
                        autoComplete="new-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) =>
                            setConfirmPassword(e.target.value)
                        }
                        required
                        minLength={8}
                        maxLength={128}
                        placeholder="Xác nhận mật khẩu mới"
                        disabled={loading}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Đang cập nhật..."
                            : "Cập nhật mật khẩu"}
                    </button>

                    <p className="auth-switch">
                        Đã nhớ mật khẩu?
                        <Link to="/login">
                            {" "}Đăng nhập ngay
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default ResetPassword;
