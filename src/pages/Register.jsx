import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../utils/apiErrors";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        full_name: "",
        username: "",
        email: "",
        password: "",
        confirm_password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        const data = {
            full_name: form.full_name.trim(),
            username: form.username.trim(),
            email: form.email.trim(),
            password: form.password
        };

        if (data.full_name.length < 2 || data.full_name.length > 100) {
            setError("Họ tên phải có từ 2 đến 100 ký tự.");
            return;
        }

        if (data.username.length < 3 || data.username.length > 50) {
            setError("Tên đăng nhập phải có từ 3 đến 50 ký tự.");
            return;
        }

        if (!data.email || data.email.length > 150) {
            setError("Email không được để trống hoặc vượt quá 150 ký tự.");
            return;
        }

        if (data.password.length < 8 || data.password.length > 128) {
            setError("Mật khẩu phải có từ 8 đến 128 ký tự.");
            return;
        }

        if (form.password !== form.confirm_password) {
            setError("Mật khẩu nhập lại không khớp");
            return;
        }

        setLoading(true);

        try {
            await register(data);

            alert("Đăng ký thành công! Hãy đăng nhập.");
            navigate("/login");

        } catch (err) {
            setError(getApiErrorMessage(err, "Đăng ký thất bại"));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-image">
                <div>
                    <h1>Khám phá Việt Nam</h1>
                    <p>
                        Hành trình tuyệt vời bắt đầu từ
                        những điểm đến tuyệt đẹp.
                    </p>
                </div>
            </div>

            <div className="auth-form-container">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <Link to="/" className="back-home">
                        ← Về trang chủ
                    </Link>

                    <h2>Tạo tài khoản</h2>
                    <p>Đăng ký để khám phá những địa điểm thú vị.</p>

                    {error && <div className="error">{error}</div>}

                    <label htmlFor="register-name">Họ và tên</label>
                    <input
                        id="register-name"
                        autoComplete="name"
                        name="full_name"
                        value={form.full_name}
                        onChange={handleChange}
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Nhập họ và tên"
                    />

                    <label htmlFor="register-username">Tên đăng nhập</label>
                    <input
                        id="register-username"
                        autoComplete="username"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                        required
                        minLength={3}
                        maxLength={50}
                        placeholder="Nhập tên đăng nhập"
                    />

                    <label htmlFor="register-email">Email</label>
                    <input
                        id="register-email"
                        autoComplete="email"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        maxLength={150}
                        placeholder="example@gmail.com"
                    />

                    <label htmlFor="register-password">Mật khẩu</label>
                    <input
                        id="register-password"
                        autoComplete="new-password"
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                        maxLength={128}
                        placeholder="Tối thiểu 8 ký tự"
                    />

                    <label htmlFor="register-confirm-password">Nhập lại mật khẩu</label>
                    <input
                        id="register-confirm-password"
                        autoComplete="new-password"
                        type="password"
                        name="confirm_password"
                        value={form.confirm_password}
                        onChange={handleChange}
                        required
                        minLength={8}
                        maxLength={128}
                        placeholder="Nhập lại mật khẩu"
                    />

                    <button disabled={loading}>
                        {loading ? "Đang đăng ký..." : "Đăng ký"}
                    </button>

                    <p className="auth-switch">
                        Đã có tài khoản?
                        <Link to="/login"> Đăng nhập</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Register;
