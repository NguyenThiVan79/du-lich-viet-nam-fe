const fieldNames = {
    full_name: "Họ tên",
    username: "Tên đăng nhập",
    email: "Email",
    password: "Mật khẩu",
    current_password: "Mật khẩu hiện tại",
    new_password: "Mật khẩu mới",
    confirm_password: "Mật khẩu xác nhận",
    token: "Liên kết đặt lại mật khẩu",
    name: "Tên",
    slug: "Đường dẫn",
    category_id: "Danh mục",
    province_id: "Tỉnh/thành phố",
    image: "Đường dẫn hình ảnh",
    is_active: "Trạng thái hiển thị",
    is_featured: "Trạng thái nổi bật",
    rating: "Số sao",
    comment: "Nhận xét",
};

function getValidationMessage(issue) {
    if (!issue || typeof issue !== "object") return "";

    const field = Array.isArray(issue.loc) ? issue.loc.at(-1) : undefined;
    const label = typeof field === "string" && Object.hasOwn(fieldNames, field)
        ? fieldNames[field]
        : undefined;

    if (label) {
        if (field !== "email" && issue.type === "value_error" && typeof issue.msg === "string") {
            return `${label}: ${issue.msg.replace(/^Value error, /, "").trim()}`;
        }
        if (issue.type === "missing") return `${label} không được để trống.`;

        if (["string_too_short", "too_short"].includes(issue.type)
            && Number.isInteger(issue.ctx?.min_length)) {
            return `${label} phải có ít nhất ${issue.ctx.min_length} ký tự.`;
        }

        if (["string_too_long", "too_long"].includes(issue.type)
            && Number.isInteger(issue.ctx?.max_length)) {
            return `${label} không được vượt quá ${issue.ctx.max_length} ký tự.`;
        }

        return `${label} không hợp lệ.`;
    }

    return typeof issue.msg === "string"
        ? issue.msg.replace(/^Value error, /, "").trim()
        : "";
}

export function getApiErrorMessage(error, fallback = "Đã xảy ra lỗi. Vui lòng thử lại.") {
    const detail = error?.response?.data?.detail;

    if (typeof detail === "string" && detail.trim()) return detail.trim();

    if (Array.isArray(detail)) {
        const messages = detail.map(getValidationMessage).filter(Boolean);
        if (messages.length) return [...new Set(messages)].join(" ");
    }

    return fallback;
}
