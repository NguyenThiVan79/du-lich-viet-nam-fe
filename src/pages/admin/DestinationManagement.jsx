
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./DestinationManagement.css";
import { useAsyncResource } from "../../hooks/useAsyncResource";
import { useAdminList } from "../../hooks/useAdminList";
import AdminPagination, { AdminFilters } from "../../components/AdminPagination";
import AdminModal from "../../components/AdminModal";
import TravelImage from "../../components/TravelImage";
import { getApiErrorMessage as getErrorMessage } from "../../utils/apiErrors";

async function loadDestinationData(signal) {
    const [categoryRes, provinceRes] = await Promise.all([
        api.get("/admin/category-options", { signal }),
        api.get("/provinces", { signal }),
    ]);

    return {
        categories: categoryRes.data,
        provinces: provinceRes.data,
    };
}

const initialForm = {
    category_id: "",
    province_id: "",
    name: "",
    slug: "",
    address: "",
    description: "",
    content: "",
    image: "",
    is_featured: false,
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

function DestinationManagement() {
    const list = useAdminList("/admin/destinations");
    const options = useAsyncResource(loadDestinationData, {
        categories: [], provinces: [],
    });
    const { data: result, setError, filters, changeFilter } = list;
    const destinations = result.items;
    const { categories, provinces } = options.data;
    const loading = list.loading || options.loading;
    const error = list.error || options.error;
    const fetchData = () => Promise.all([list.reload(), options.reload()]);
    const [message, setMessage] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(initialForm);

    const [updatingId, setUpdatingId] = useState(null);

    const openAddForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setMessage("");
        setError("");
        setShowForm(true);
    };

    const openEditForm = (place) => {
        setEditingId(place.id);
        setForm({
            category_id: String(place.category_id),
            province_id: String(place.province_id),
            name: place.name || "",
            slug: place.slug || "",
            address: place.address || "",
            description: place.description || "",
            content: place.content || "",
            image: place.image || "",
            is_featured: place.is_featured || false,
            is_active: place.is_active,
        });
        setMessage("");
        setError("");
        setShowForm(true);
    };

    const handleNameChange = (value) => {
        setForm((previous) => ({
            ...previous,
            name: value,
            slug: editingId
                ? previous.slug
                : createSlug(value),
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (saving || updatingId !== null) return;
        setSaving(true);
        setError("");
        setMessage("");

        const payload = {
            category_id: Number(form.category_id),
            province_id: Number(form.province_id),
            name: form.name.trim(),
            slug: form.slug.trim(),
            address: form.address.trim() || null,
            description: form.description.trim() || null,
            content: form.content.trim() || null,
            image: form.image.trim() || null,
            is_featured: form.is_featured,
        };

        if (editingId !== null) {
            payload.is_active = form.is_active;
        }

        try {
            if (editingId !== null) {
                await api.put(
                    `/admin/destinations/${editingId}`,
                    payload
                );
                setMessage("Cập nhật địa điểm thành công!");
            } else {
                await api.post("/admin/destinations", payload);
                setMessage("Thêm địa điểm thành công!");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);
            await fetchData();
        } catch (err) {
            console.error("Lỗi lưu địa điểm:", err);
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (place) => {
        if (updatingId !== null || saving) return;
        const action = place.is_active ? "ẩn" : "khôi phục";

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${action} địa điểm "${place.name}" không?`
        );

        if (!confirmed) return;

        setUpdatingId(place.id);
        setError("");
        setMessage("");

        try {
            if (place.is_active) {
                await api.delete(`/admin/destinations/${place.id}`);
                setMessage("Đã ẩn địa điểm khỏi trang chủ.");
            } else {
                await api.put(`/admin/destinations/${place.id}`, {
                    is_active: true,
                });
                setMessage(isCategoryActive(place.category_id)
                    ? "Đã khôi phục địa điểm."
                    : "Đã khôi phục địa điểm. Địa điểm sẽ hiển thị công khai khi danh mục được khôi phục.");
            }

            await fetchData();
        } catch (err) {
            console.error("Lỗi thay đổi trạng thái địa điểm:", err);
            setError(getErrorMessage(err));
        } finally {
            setUpdatingId(null);
        }
    };

    const isCategoryActive = (categoryId) => categories.some(
        (category) => category.id === categoryId && category.is_active
    );

    const getCategoryName = (categoryId) => {
        return categories.find(
            (item) => item.id === categoryId
        )?.name || `Danh mục #${categoryId}`;
    };

    const getProvinceName = (provinceId) => {
        return provinces.find(
            (item) => item.id === provinceId
        )?.name || `Tỉnh/thành #${provinceId}`;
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
                        <h1>Quản lý địa điểm du lịch</h1>
                        <p>
                            Thêm, chỉnh sửa và quản lý các địa điểm
                            du lịch trên website.
                        </p>
                    </div>

                    <button
                        className="add-destination-btn"
                        onClick={openAddForm}
                        disabled={saving || updatingId !== null || loading}
                    >
                        + Thêm địa điểm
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
                            <h3>Danh sách địa điểm</h3>
                            <span>
                                Tổng số: {result.total} địa điểm
                            </span>
                        </div>

                        <AdminFilters filters={filters} onChange={changeFilter} disabled={saving || updatingId !== null || options.loading}
                            placeholder="Tìm theo tên, slug hoặc địa chỉ..."
                            fields={[
                                { key: "category_id", label: "Danh mục", options: categories.map((item) => ({ value: item.id, label: item.name })) },
                                { key: "province_id", label: "Tỉnh / thành", options: provinces.map((item) => ({ value: item.id, label: item.name })) },
                                { key: "is_featured", label: "Nổi bật", options: [{ value: "true", label: "Nổi bật" }, { value: "false", label: "Khác" }] },
                            ]} />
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
                                        <th>Địa điểm</th>
                                        <th>Danh mục</th>
                                        <th>Tỉnh/thành</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {destinations.length > 0 ? (
                                        destinations.map(
                                            (place, index) => (
                                                <tr key={place.id}>
                                                    <td>{(result.page - 1) * result.page_size + index + 1}</td>

                                                    <td>
                                                        <div className="destination-name-cell">
                                                            {place.image ? (
                                                                <TravelImage compact
                                                                    src={place.image}
                                                                    alt={place.name}
                                                                />
                                                            ) : (
                                                                <div className="destination-no-image">
                                                                    Ảnh
                                                                </div>
                                                            )}

                                                            <div>
                                                                <strong>
                                                                    {place.name}
                                                                </strong>
                                                                <small>
                                                                    {place.slug}
                                                                </small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        {getCategoryName(
                                                            place.category_id
                                                        )}
                                                    </td>

                                                    <td>
                                                        {getProvinceName(
                                                            place.province_id
                                                        )}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={
                                                                place.is_active && isCategoryActive(place.category_id)
                                                                    ? "status-active"
                                                                    : "status-hidden"
                                                            }
                                                        >
                                                            {place.is_active
                                                                ? (isCategoryActive(place.category_id) ? "Đang hiển thị" : "Ẩn theo danh mục")
                                                                : "Đã ẩn"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="destination-actions">
                                                            <button
                                                                className="edit-btn"
                                                                disabled={saving || updatingId !== null}
                                                                onClick={() =>
                                                                    openEditForm(place)
                                                                }
                                                            >
                                                                Sửa
                                                            </button>

                                                            <button
                                                                className={
                                                                    place.is_active
                                                                        ? "hide-btn"
                                                                        : "restore-btn"
                                                                }
                                                                onClick={() => handleToggleActive(place)}
                                                                disabled={saving || updatingId !== null}
                                                            >
                                                                {place.is_active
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
                                                colSpan="6"
                                                className="empty-destinations"
                                            >
                                                Không tìm thấy địa điểm nào.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {!error && <AdminPagination result={result} loading={loading} disabled={saving || updatingId !== null} onChange={changeFilter} />}
                    {error && <button className="favorite-button" onClick={fetchData}>Thử tải lại danh sách</button>}
                </section>

                {showForm && (
                    <AdminModal titleId="destination-form-title" onClose={() => setShowForm(false)} busy={saving}>
                            <div className="destination-modal-header">
                                <h2 id="destination-form-title">
                                    {editingId !== null
                                        ? "Chỉnh sửa địa điểm"
                                        : "Thêm địa điểm mới"}
                                </h2>

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    disabled={saving}
                                    className="close-modal-btn"
                                    aria-label="Đóng form địa điểm"
                                >
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                {error && <div className="management-message error" role="alert">{error}</div>}
                                <div className="destination-form-grid">
                                    <label>
                                        Tên địa điểm *
                                        <input
                                            required
                                            maxLength="200"
                                            value={form.name}
                                            onChange={(event) =>
                                                handleNameChange(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Ví dụ: Vịnh Hạ Long"
                                        />
                                    </label>

                                    <label>
                                        Đường dẫn (slug) *
                                        <input
                                            required
                                            maxLength="220"
                                            value={form.slug}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    slug: createSlug(
                                                        event.target.value
                                                    ),
                                                })
                                            }
                                            placeholder="vinh-ha-long"
                                        />
                                    </label>

                                    <label>
                                        Danh mục *
                                        <select
                                            required
                                            value={form.category_id}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    category_id: event.target.value,
                                                })
                                            }
                                        >
                                            <option value="">
                                                -- Chọn danh mục --
                                            </option>
                                            {categories.map((category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}{category.is_active ? "" : " (đã ẩn)"}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        Tỉnh/thành phố *
                                        <select
                                            required
                                            value={form.province_id}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    province_id: event.target.value,
                                                })
                                            }
                                        >
                                            <option value="">
                                                -- Chọn tỉnh/thành --
                                            </option>
                                            {provinces.map((province) => (
                                                <option
                                                    key={province.id}
                                                    value={province.id}
                                                >
                                                    {province.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="form-full-width">
                                        Địa chỉ
                                        <input
                                            value={form.address}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    address: event.target.value,
                                                })
                                            }
                                            placeholder="Nhập địa chỉ cụ thể"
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
                                        Mô tả ngắn
                                        <textarea
                                            rows="3"
                                            value={form.description}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    description: event.target.value,
                                                })
                                            }
                                            placeholder="Nhập mô tả ngắn về địa điểm"
                                        />
                                    </label>

                                    <label className="form-full-width">
                                        Nội dung chi tiết
                                        <textarea
                                            rows="5"
                                            value={form.content}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    content: event.target.value,
                                                })
                                            }
                                            placeholder="Nhập nội dung giới thiệu chi tiết"
                                        />
                                    </label>

                                    <label className="featured-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={form.is_featured}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    is_featured: event.target.checked,
                                                })
                                            }
                                        />
                                        Địa điểm nổi bật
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
                                            Hiển thị trên trang chủ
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
                                                : "Thêm địa điểm"}
                                    </button>
                                </div>
                            </form>
                    </AdminModal>
                )}
            </main>
        </div>
    );
}

export default DestinationManagement;
