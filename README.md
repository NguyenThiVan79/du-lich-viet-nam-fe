# React + Vite

Tài liệu các luồng giao diện và chức năng của dự án: [docs/README.md](../docs/README.md).

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

cd D:/DACN/DU-LICH-VIET-NAM/be
.\.venv\Scripts\python.exe -m alembic upgrade head
./.venv/Scripts/python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
cd D:/DACN/DU-LICH-VIET-NAM/fe
npm run dev

## Kiểm thử trình duyệt

Từ thư mục gốc `DU-LICH-VIET-NAM`, chạy bằng PowerShell:

```powershell
.\be\.venv\Scripts\python.exe -B database-audit/run_ui_checks.py
```

Yêu cầu Chrome cài tại `C:\Program Files\Google\Chrome\Application\chrome.exe`, thư viện BE hiện có và các cổng 18273–18275 còn trống. Bộ kiểm thử khởi động FE thật, Chrome headless và API kiểm thử riêng. API chỉ đọc nội dung từ PostgreSQL, tạo tài khoản giả và thực hiện mọi thao tác ghi trên SQLite riêng; không gửi email. Các tiến trình kiểm thử được dừng khi hoàn tất.

Kết quả và ảnh chụp lưu trong `database-audit/browser_qa_<timestamp>/`. Kiểm tra gồm đăng ký/đăng nhập, tìm kiếm, liên kết footer, yêu thích, đánh giá, hồ sơ, đổi mật khẩu, phân trang quản trị, kiểm duyệt đánh giá, lỗi slug trùng và điều khiển modal bằng Tab/Escape. Có 60 lần kiểm tra bố cục ở các chiều rộng 1440, 768, 390 và 320 px; đây là giả lập viewport trên Chrome, không thay thế kiểm thử trên thiết bị thật hoặc các trình duyệt khác.

Lần kiểm tra ngày 30/11/2026 tại `database-audit/browser_qa_20261130_080351_992364/report.json`: các luồng đạt, không tràn ngang, không ghi nhận exception JavaScript và dấu kiểm tra dữ liệu PostgreSQL trước/sau trùng nhau. Đã sửa header/tablet, nút đăng xuất xuống dòng, bố cục dashboard trên điện thoại, ảnh tải lỗi, nhãn form, tiêu đề/ngôn ngữ trang và lỗi hiển thị thông báo bên trong modal quản trị.
