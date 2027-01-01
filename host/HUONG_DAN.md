# Hướng dẫn host

Hướng dẫn chạy Node.js/TypeScript, kết nối điện thoại, cấu hình VPS, build APK, kiểm thử và các giới hạn hiện tại nằm trong [README của dự án](../README.md).

Chạy nhanh từ thư mục này với Node.js từ 22.13.0 trở lên.

~~~powershell
npm ci
npm run build
npm run start:pc
~~~

Host TCP dùng cổng 6631, bảng điều khiển ở http://127.0.0.1:6630 và dữ liệu SQLite nằm trong data/aov.sqlite3. Lệnh npm run verify thực hiện build React/shadcn cùng server và chạy 15 bài kiểm thử.

Tài khoản khởi đầu được cấp full 66 tướng và quyền sở hữu 402 ID cấu hình trang phục native, gồm ngoại hình gốc. Client chỉ hiển thị các mục có đủ tài nguyên mô hình. Tài khoản ở cấp 1, tiền bằng 0 và ngọc trống. Migration full_ownership_v1 cấp quyền cho tài khoản cũ trong SQLite trên PC. Đăng nhập lại để nhận hồ sơ mới. Chi tiết các migration được mô tả trong README.

Mặc định mở đủ 10 phép phù trợ qua cột talent_unlock_level=19. Host tự thêm cột này cho database cũ. Cài bản APK được build từ source mới để áp dụng quyền mở phù trợ trong client, rồi đăng nhập lại.
