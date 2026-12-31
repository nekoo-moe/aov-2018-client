# Đối chiếu host PC và APK VPS

Nguồn đối chiếu gồm analysis/decompiled/VpsMultiplayerClient.cs, LocalOfflineServer.cs và host/src/server.ts. Chưa có mã nguồn hoặc binary máy chủ VPS gốc, nên hành vi tái dựng dựa trên giao thức mà client phát và nhận.

| Nhóm | Gói client gửi | Gói client nhận | Tình trạng |
| --- | --- | --- | --- |
| Kết nối và tài khoản | 1, 3, 5, 6 | 2, 4, 7, 8 | Có triển khai, kiểm thử đăng ký và password/token login |
| Hồ sơ | 9 | 38 | Có triển khai, tiền/cấp/quyền sở hữu khởi đầu được lấy từ PC và áp dụng vào cache native |
| Phòng và bot | 16, 17, 18, 20, 21, 30, 31, 37 | 22, 23, 24, 27 | Có triển khai, kiểm thử quyền host, ghế, bot, chuyển chủ |
| Tổ đội và ghép trận | 16, 25, 26 | 22, 39 | Có triển khai, kiểm thử giữ nhóm cùng phe |
| Chọn tướng | 19 | 39, 40 | Có triển khai, kiểm thử chuyển sang tải trận |
| Tải trận | 33 | 32, 34 | Có triển khai, timeout và điều kiện chuyển pha là hành vi tái dựng |
| Frame | 48, 58 | 49 | Có relay, giữ tối đa 30 command mỗi tick, hash lệch được ghi log |
| Kết thúc trận | 35 | 36 | Nhận báo cáo client, chưa có engine xác thực kết quả độc lập |
| Chat | 28, 52 | 29, 53 | Có world/battle chat và lọc phe |
| Xếp hạng | 41 | 42 | Có trả bảng, chưa xác minh công thức tiến triển rank của VPS gốc |
| Bạn bè | 43, 45, 46, 47, 50 | 44, 51 | Có tìm, mời, nhận, xóa và lưu dữ liệu |
| Lịch sử | 54, 55 | 56 | Lưu opaque Base64, giữ tối đa 20 bản ghi, cần xác nhận hiển thị TDR thật |
| Ngọc | 57 | 7.symbol_data | Giữ object JSON dưới dạng chuỗi, cần xác nhận các page native thật |

## Các phần chưa đạt parity đầy đủ

- Mô phỏng chiến đấu, vật lý và AI còn chạy trong game client.
- Kết quả trận do client báo về. Chưa xác minh kết quả bằng một mô phỏng độc lập trên PC.
- Mất kết nối trong trận hiện làm kết thúc trận và trao thắng cho phe còn lại. Chưa có snapshot hoặc phát lại để hồi phục trận.
- Frame hash lệch được ghi log. Chưa có đồng bộ lại trạng thái hoặc sửa desync.
- Host tự lấp ghế trống bằng bot khi bắt đầu chọn tướng. Chưa có server gốc để xác nhận hành vi này.
- Tick mặc định 66 ms, chọn tướng 60 giây và tải trận 120 giây là cấu hình tái dựng.
- Lớp dựng lobby native còn chạy trên client và lấy hồ sơ PC qua helper. Mua tướng, ngọc, trang phục và công thức thưởng cần thêm giao dịch host.
- Chưa kiểm chứng toàn bộ chức năng bằng nhiều client Android thật.
