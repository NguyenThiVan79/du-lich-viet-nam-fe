
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./DestinationManagement.css";
import { useAdminList } from "../../hooks/useAdminList";
import AdminPagination, { AdminFilters } from "../../components/AdminPagination";
import AdminModal from "../../components/AdminModal";
import TravelImage from "../../components/TravelImage";
import { getApiErrorMessage as getErrorMessage } from "../../utils/apiErrors";

const initialForm = {
    name: "",
    slug: "",
    description: "",
    image: "",
    is_active: true,
};

function createSlug(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function CategoryManagement() {
    const { data: result, loading, error, setError, reload: fetchCategories, filters, changeFilter } = useAdminList("/admin/categories");
    const categories = result.items;
    const [message, setMessage] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(initialForm);

    const [updatingId, setUpdatingId] = useState(null);

    // Mở form thêm
    const openAddForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setMessage("");
        setError("");
        setShowForm(true);
    };

    // Mở form chỉnh sửa
    const openEditForm = (category) => {
        setEditingId(category.id);

        setForm({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            image: category.image || "",
            is_active: category.is_active,
        });

        setMessage("");
        setError("");
        setShowForm(true);
    };

    // Tự động tạo slug khi nhập tên
    const handleNameChange = (value) => {
        setForm((previous) => ({
            ...previous,
            name: value,
            slug: editingId !== null
                ? previous.slug
                : createSlug(value),
        }));
    };

    // Thêm hoặc cập nhật danh mục
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (saving || updatingId !== null) return;

        setSaving(true);
        setError("");
        setMessage("");

        const payload = {
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description.trim() || null,
            image: form.image.trim() || null,
        };

        if (editingId !== null) {
            payload.is_active = form.is_active;
        }

        try {
            if (editingId !== null) {
                await api.put(
                    `/admin/categories/${editingId}`,
                    payload
                );

                setMessage("Cập nhật danh mục thành công!");
            } else {
                await api.post("/admin/categories", payload);

                setMessage("Thêm danh mục thành công!");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchCategories();
        } catch (err) {
            console.error("Lỗi lưu danh mục:", err);
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // Ẩn hoặc khôi phục danh mục
    const handleToggleActive = async (category) => {
        if (updatingId !== null || saving) return;
        const action = category.is_active ? "ẩn" : "khôi phục";

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${action} danh mục "${category.name}" không?`
        );

        if (!confirmed) return;

        setUpdatingId(category.id);
        setError("");
        setMessage("");

        try {
            if (category.is_active) {
                await api.delete(`/admin/categories/${category.id}`);
                setMessage("Đã ẩn danh mục thành công!");
            } else {
                await api.put(`/admin/categories/${category.id}`, {
                    is_active: true,
                });

                setMessage("Đã khôi phục danh mục thành công!");
            }

            await fetchCategories();
        } catch (err) {
            console.error("Lỗi thay đổi trạng thái danh mục:", err);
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
                            QUẢN LÝ NỘI DUNG
                        </p>

                        <h1>Quản lý danh mục du lịch</h1>

                        <p>
                            Thêm, chỉnh sửa và quản lý các danh mục
                            du lịch trên website.
                        </p>
                    </div>

                    <button
                        className="add-destination-btn"
                        onClick={openAddForm}
                        disabled={saving || updatingId !== null || loading}
                    >
                        + Thêm danh mục
                    </button>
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
                            <h3>Danh sách danh mục</h3>

                            <span>
                                Tổng số: {result.total} danh mục
                            </span>
                        </div>

                        <AdminFilters filters={filters} onChange={changeFilter} disabled={saving || updatingId !== null}
                            placeholder="Tìm theo tên hoặc slug danh mục..." />
                    </div>

                    {loading ? (
                        <p className="management-loading">
                            Đang tải dữ liệu...
                        </p>
                    ) : error ? <p className="management-loading">Không thể tải danh sách. Vui lòng thử lại.</p> : (
                        <div className="destination-table-wrapper">
                            <table className="destination-table">
                                <thead>
                                    <tr>
                                        <th>STT</th>
                                        <th>Danh mục</th>
                                        <th>Mô tả</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {categories.length > 0 ? (
                                        categories.map(
                                            (category, index) => (
                                                <tr key={category.id}>
                                                    <td>{(result.page - 1) * result.page_size + index + 1}</td>

                                                    <td>
                                                        <div className="destination-name-cell">
                                                            {category.image ? (
                                                                <TravelImage compact
                                                                    src={category.image}
                                                                    alt={category.name}
                                                                />
                                                            ) : (
                                                                <div className="destination-no-image">
                                                                    Ảnh
                                                                </div>
                                                            )}

                                                            <div>
                                                                <strong>
                                                                    {category.name}
                                                                </strong>

                                                                <small>
                                                                    {category.slug}
                                                                </small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        {category.description || "Chưa có mô tả"}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={
                                                                category.is_active
                                                                    ? "status-active"
                                                                    : "status-hidden"
                                                            }
                                                        >
                                                            {category.is_active
                                                                ? "Đang hiển thị"
                                                                : "Đã ẩn"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="destination-actions">
                                                            <button
                                                                className="edit-btn"
                                                                disabled={saving || updatingId !== null}
                                                                onClick={() =>
                                                                    openEditForm(category)
                                                                }
                                                            >
                                                                Sửa
                                                            </button>

                                                            <button
                                                                className={
                                                                    category.is_active
                                                                        ? "hide-btn"
                                                                        : "restore-btn"
                                                                }
                                                                onClick={() => handleToggleActive(category)}
                                                                disabled={saving || updatingId !== null}
                                                            >
                                                                {category.is_active
                                                                    ? "Ẩn"
                                                                    : "Khôi phục"}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        )
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="empty-destinations"
                                            >
                                                Không tìm thấy danh mục nào.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {!error && <AdminPagination result={result} loading={loading} disabled={saving || updatingId !== null} onChange={changeFilter} />}
                    {error && <button className="favorite-button" onClick={() => fetchCategories()}>Thử tải lại danh sách</button>}
                </section>

                {showForm && (
                    <AdminModal titleId="category-form-title" onClose={() => setShowForm(false)} busy={saving}>
                            <div className="destination-modal-header">
                                <h2 id="category-form-title">
                                    {editingId !== null
                                        ? "Chỉnh sửa danh mục"
                                        : "Thêm danh mục mới"}
                                </h2>

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    disabled={saving}
                                    className="close-modal-btn"
                                    aria-label="Đóng form danh mục"
                                >
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                {error && <div className="management-message error" role="alert">{error}</div>}
                                <div className="destination-form-grid">
                                    <label className="form-full-width">
                                        Tên danh mục *
                                        <input
                                            required
                                            maxLength="100"
                                            value={form.name}
                                            onChange={(event) =>
                                                handleNameChange(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Ví dụ: Du lịch biển"
                                        />
                                    </label>

                                    <label className="form-full-width">
                                        Đường dẫn (slug) *
                                        <input
                                            required
                                            maxLength="120"
                                            value={form.slug}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    slug: createSlug(
                                                        event.target.value
                                                    ),
                                                })
                                            }
                                            placeholder="du-lich-bien"
                                        />
                                    </label>

                                    <label className="form-full-width">
                                        Đường dẫn hình ảnh
                                        <input
                                            value={form.image}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    image: event.target.value,
                                                })
                                            }
                                            placeholder="https://..."
                                        />
                                    </label>

                                    <label className="form-full-width">
                                        Mô tả danh mục
                                        <textarea
                                            rows="5"
                                            value={form.description}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    description: event.target.value,
                                                })
                                            }
                                            placeholder="Nhập mô tả danh mục du lịch"
                                        />
                                    </label>

                                    {editingId !== null && (
                                        <label className="featured-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={form.is_active}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        is_active: event.target.checked,
                                                    })
                                                }
                                            />

                                            Hiển thị danh mục trên website
                                        </label>
                                    )}
                                </div>

                                <div className="destination-form-actions">
                                    <button
                                        type="button"
                                        className="cancel-form-btn"
                                        onClick={() => setShowForm(false)}
                                        disabled={saving || updatingId !== null}
                                    >
                                        Hủy
                                    </button>

                                    <button
                                        type="submit"
                                        className="save-form-btn"
                                        disabled={saving || updatingId !== null}
                                    >
                                        {saving
                                            ? "Đang lưu..."
                                            : editingId !== null
                                                ? "Lưu thay đổi"
                                                : "Thêm danh mục"}
                                    </button>
                                </div>
                            </form>
                    </AdminModal>
                )}
            </main>
        </div>
    );
}

export default CategoryManagement;
