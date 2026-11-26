
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./DestinationManagement.css";

function getErrorMessage(error) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") return detail;

    if (Array.isArray(detail)) {
        return detail.map((item) => item.msg).join(", ");
    }

    return "Đã xảy ra lỗi. Vui lòng thử lại.";
}

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const fetchUsers = async (keyword = "") => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/users", {
                params: { search: keyword }
            });

            setUsers(response.data);
        } catch (err) {
            console.error("Lỗi tải danh sách người dùng:", err);
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleSearch = (value) => {
        setSearch(value);
        fetchUsers(value.trim());
    };

    const handleToggleStatus = async (user) => {
        const action = user.is_active ? "khóa" : "mở khóa";

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${action} tài khoản "${user.username}" không?`
        );

        if (!confirmed) return;

        setError("");
        setMessage("");
        setUpdatingId(user.id);

        try {
            await api.patch(`/admin/users/${user.id}/status`, {
                is_active: !user.is_active
            });

            setMessage(
                user.is_active
                    ? "Đã khóa tài khoản người dùng."
                    : "Đã mở khóa tài khoản người dùng."
            );

            await fetchUsers(search.trim());
        } catch (err) {
            console.error("Lỗi thay đổi trạng thái tài khoản:", err);
            setError(getErrorMessage(err));
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="destination-management">
            <header className="management-header">
                <div>
                    <h2>DU LỊCH VIỆT NAM</h2>
                    <span>KHU VỰC QUẢN TRỊ</span>
                </div>

                <Link to="/admin" className="back-admin">
                    ← Trang quản trị
                </Link>
            </header>

            <main className="management-main">
                <div className="management-title">
                    <div>
                        <p className="management-subtitle">
                            QUẢN LÝ TÀI KHOẢN
                        </p>

                        <h1>Quản lý người dùng</h1>

                        <p>
                            Theo dõi thông tin, vai trò và trạng thái
                            tài khoản trên website.
                        </p>
                    </div>
                </div>

                {message && (
                    <div className="management-message success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="management-message error">
                        {error}
                    </div>
                )}

                <section className="destination-panel">
                    <div className="destination-toolbar">
                        <div>
                            <h3>Danh sách người dùng</h3>
                            <span>
                                Tổng số: {users.length} tài khoản
                            </span>
                        </div>

                        <input
                            type="text"
                            placeholder="Tìm theo họ tên, username hoặc email..."
                            value={search}
                            onChange={(event) =>
                                handleSearch(event.target.value)
                            }
                        />
                    </div>

                    {loading ? (
                        <p className="management-loading">
                            Đang tải dữ liệu...
                        </p>
                    ) : (
                        <div className="destination-table-wrapper">
                            <table className="destination-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Họ và tên</th>
                                        <th>Tên đăng nhập</th>
                                        <th>Email</th>
                                        <th>Vai trò</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.length > 0 ? (
                                        users.map((user) => (
                                            <tr key={user.id}>
                                                <td>{user.id}</td>

                                                <td>
                                                    <strong>
                                                        {user.full_name}
                                                    </strong>
                                                </td>

                                                <td>{user.username}</td>

                                                <td>{user.email}</td>

                                                <td>
                                                    <span
                                                        className={
                                                            user.role === "admin"
                                                                ? "user-role-admin"
                                                                : "user-role-normal"
                                                        }
                                                    >
                                                        {user.role === "admin"
                                                            ? "Admin"
                                                            : "User"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className={
                                                            user.is_active
                                                                ? "status-active"
                                                                : "status-hidden"
                                                        }
                                                    >
                                                        {user.is_active
                                                            ? "Hoạt động"
                                                            : "Đã khóa"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="destination-actions">
                                                        <button
                                                            className={
                                                                user.is_active
                                                                    ? "hide-btn"
                                                                    : "restore-btn"
                                                            }
                                                            disabled={
                                                                updatingId === user.id
                                                            }
                                                            onClick={() =>
                                                                handleToggleStatus(user)
                                                            }
                                                        >
                                                            {updatingId === user.id
                                                                ? "Đang xử lý..."
                                                                : user.is_active
                                                                    ? "Khóa"
                                                                    : "Mở khóa"}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="7"
                                                className="empty-destinations"
                                            >
                                                Không tìm thấy người dùng nào.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserManagement;
