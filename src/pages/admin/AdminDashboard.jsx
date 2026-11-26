
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminDashboard() {
    const { user, logout } = useAuth();

    return (
        <div style={{
            minHeight: "100vh",
            background: "#f5f7fa"
        }}>
            <header style={{
                background: "#ffffff",
                padding: "20px 40px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
            }}>
                <h2 style={{ color: "#008B96", margin: 0 }}>
                    DU LỊCH VIỆT NAM
                </h2>

                <div>
                    <span>
                        Xin chào, {user?.full_name}
                    </span>

                    <button
                        onClick={logout}
                        style={{
                            marginLeft: "20px",
                            padding: "10px 16px",
                            border: "none",
                            borderRadius: "6px",
                            background: "#dc3545",
                            color: "white",
                            cursor: "pointer"
                        }}
                    >
                        Đăng xuất
                    </button>
                </div>
            </header>

            <main style={{ padding: "40px" }}>
                <h1>Trang quản trị Admin</h1>

                <p style={{ color: "#666", lineHeight: "1.8" }}>
                    Chào mừng bạn đến với hệ thống quản trị
                    website Du Lịch Việt Nam.
                </p>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "20px",
                    marginTop: "30px"
                }}>
                    <Link
                        to="/admin/destinations"
                        className="admin-card"
                        style={{
                            textDecoration: "none",
                            color: "inherit",
                            display: "block"
                        }}
                    >
                        <h3>Quản lý địa điểm</h3>
                        <p>Thêm, sửa và quản lý địa điểm du lịch.</p>
                    </Link>

                    <Link
                        to="/admin/categories"
                        className="admin-card"
                        style={{
                            textDecoration: "none",
                            color: "inherit",
                            display: "block"
                        }}
                    >
                        <h3>Quản lý danh mục</h3>
                        <p>Quản lý các danh mục du lịch.</p>
                    </Link>

                    <Link
                        to="/admin/users"
                        className="admin-card"
                        style={{
                            display: "block",
                            textDecoration: "none",
                            color: "inherit"
                        }}
                    >
                        <h3>Quản lý người dùng</h3>
                        <p>Xem danh sách, tìm kiếm và quản lý tài khoản người dùng.</p>
                    </Link>

                  <Link
                    to="/admin/statistics"
                    className="admin-card"
                    style={{
                        display: "block",
                        textDecoration: "none",
                        color: "inherit"
                    }}
                >
                    <h3>Thống kê</h3>
                    <p>Theo dõi dữ liệu hoạt động website.</p>
                </Link>
                </div>

                <Link
                    to="/"
                    style={{
                        display: "inline-block",
                        marginTop: "30px",
                        color: "#008B96"
                    }}
                >
                    ← Quay lại trang chủ
                </Link>
            </main>
        </div>
    );
}

export default AdminDashboard;
