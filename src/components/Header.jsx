import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/");
    }

    return (
        <header className="header">
            <Link to="/" className="logo">
                <span>V</span> DU LỊCH VIỆT NAM
            </Link>

            <nav>
                <Link to="/">Trang chủ</Link>
                <a href="/#destinations">Địa điểm</a>
                <a href="/#categories">Danh mục</a>
                <a href="/#about">Giới thiệu</a>
            </nav>

            <div className={`header-actions${user?.role === "admin" ? " header-actions-admin" : ""}`}>
                {user ? (
                    <>
                        <Link to="/profile" className="user-name" title={`Xin chào, ${user.full_name}`}>
                            Xin chào, {user.full_name}
                        </Link>

                        {user?.role === "admin" && (
                            <button
                                className="admin-access-button"
                                onClick={() => navigate("/admin")}
                            >
                                Quản trị Admin
                            </button>
                        )}
                        <button
                            className="btn-outline"
                            onClick={handleLogout}
                        >
                            Đăng xuất
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn-login">
                            Đăng nhập
                        </Link>

                        <Link to="/register" className="btn-primary">
                            Đăng ký
                        </Link>
                    </>
                )}
            </div>
        </header>
    );
}

export default Header;
