# AOV PC Việt 1.19.1.1

APK dùng mã ứng dụng com.garena.game.kgsam.offline.compat và chữ ký phát triển riêng để cài song song với bản Offline gốc.

## Kết nối

Host Node.js và TypeScript bind 0.0.0.0, cổng TCP 6631 khi dùng npm run start:pc. Bảng điều khiển ở http://127.0.0.1:6630 và tự liệt kê địa chỉ IPv4 của máy chạy host. Bản cài mới yêu cầu nhập địa chỉ máy chủ, địa chỉ đã lưu được dùng cho lần đăng nhập sau. Mọi điện thoại tham gia cùng phòng cần nhập cùng địa chỉ máy chủ.

Trong thư mục host, chạy npm run build rồi npm run start:pc khi tiến trình hiện tại đã dừng. Cơ sở dữ liệu SQLite nằm ở host/data/aov.sqlite3.

Màn hình đăng nhập có ô IP/cổng, đăng ký, đăng nhập và ghi nhớ phiên. Địa chỉ sai được chặn trước khi kết nối. Đổi máy chủ xóa token đăng nhập đã lưu. Trong sảnh, nút PC mở danh sách phòng, tạo phòng, vào theo mã, thêm máy, bắt đầu và rời phòng. Các thao tác phòng gửi gói TCP tới PC.

## Cấu trúc thực tế

Bản PC sử dụng luồng đăng nhập và networking từ APK VPS được cung cấp. Account, token, phòng, ghép đội, chat, bạn bè, lịch sử, dữ liệu ngọc và lịch phát frame do host PC xử lý.

DLL dùng LocalOfflineServer làm lớp chuyển hồ sơ JSON sang cấu trúc lobby native của game. Helper PlayerDefaults đọc tiền, cấp và quyền sở hữu do PC trả về. Tài khoản bắt đầu cấp 1, tiền bằng 0 và ngọc trống, được PC cấp full 66 tướng và 402 ID cấu hình trang phục native, gồm ngoại hình gốc. Catalog client chỉ hiển thị trang phục có đủ tài nguyên, lần kiểm tra trên thiết bị ghi nhận 198 mục. Migration full_ownership_v1 cập nhật quyền sở hữu tài khoản cũ trong SQLite trên PC. Đăng nhập lại để nhận hồ sơ mới. Các menu lobby cũ vẫn cần lớp tương thích này. Giao dịch mua tướng, ngọc và trang phục cần xử lý thêm trên host.

Nhánh HandleMatchReq để tạo trận bot đã được đổi sang tạo phòng và gửi lệnh bắt đầu cho PC, bao gồm bản đồ và độ khó AI. Độ khó được host gửi lại trong gói chọn tướng và tải trận. Đã xác nhận trên Galaxy A12 một phòng PC có một người và chín bot vào giai đoạn fight và tăng frame.

Chiến đấu sử dụng mô hình lockstep. Game trên điện thoại tính toán nhân vật, AI và vật lý. PC phân phối lệnh và frame, ghi nhận hash, nhận báo cáo kết quả từ client. Host chưa có engine chiến đấu độc lập để xác thực thắng thua hoặc phục hồi trạng thái trận. Gói APK chỉ cung cấp Unity và plugin native ARM32, thiếu engine/server binary Windows hoặc Linux và mã nguồn native để chuyển mô phỏng sang PC.

## Tiếng Việt

Giao diện kết nối/phòng được dịch có dấu. Tra cứu văn bản ưu tiên trường szVN có sẵn, tiếp theo là bảng thuật ngữ AVIX EN/VI và bảng nhãn do dự án biên soạn. Bảng thuật ngữ có 167 mục dịch, khớp 90 tên khác nhau tại 164 trong 26.892 khóa của bản EN. Nguồn có commit và SHA-256 cố định, cách tạo lại và giấy phép được ghi trong game-data/vietnamese-sources.md. Chưa thu được languageMap tiếng Việt đầy đủ. Tên kỹ năng, mô tả dài, hình chứa chữ và lồng tiếng chưa được Việt hóa toàn bộ.

## Android

Đã sửa xin quyền lưu trữ cho API 23 trở lên, gồm nhánh bị bỏ qua ở API 33/34, ngăn khởi chạy khi chưa được cấp quyền, bật giải nén thư viện native và lưu trữ legacy. Target SDK giữ 28, min SDK của bản ký lại là 23.

APK vẫn dùng armeabi-v7a. Galaxy A12 được kết nối chạy Android 12 và hỗ trợ cả ARM32/ARM64. Thiết bị chỉ chạy ARM64 cần engine và plugin ARM64 được build từ nguồn tương thích. Các thay đổi manifest và smali không tạo được các thư viện ARM64 đó.

## Kiểm chứng

Mười lăm kiểm thử đã qua, bao gồm dashboard React/shadcn, hồ sơ mặc định full quyền sở hữu tướng/trang phục và phù trợ, nâng cấp tài khoản cũ với tiến độ đã lưu, migration dữ liệu mẫu, hai client mô phỏng tải trận, trao đổi frame và kết thúc trận, đăng nhập, phòng/bot, ghép đội, chat, bạn bè và lưu trữ qua restart. Payload frame của các test là dữ liệu kiểm thử giao thức.

Client đọc talent_unlock_level từ hồ sơ PC. Mặc định 19 mở đủ 10 phép trong SkillUnlock.bytes. Đã thực thi helper sau biên dịch với cả 10 mốc native trên hồ sơ cấp 1, kiểm tra fallback khi thiếu trường và giữ tiến độ cấp cao hơn. Đã đối chiếu bốn điều kiện mở trong CAddSkillSys/CAddSkillView và giữ cách đọc cấp tài khoản ở tiêu đề danh sách. Cần cài APK build mới để áp dụng thay đổi trên thiết bị.

Đóng gói đã đối chiếu CRC và kích thước của 10.726 tài nguyên với APK nguồn, cùng 21 thư viện native ARM32. APK đã kiểm tra chữ ký v1, v2, v3 và zipalign.

Trên Galaxy A12, APK đã cài thành công và vào sảnh bằng tài khoản đăng ký trên PC. Host ghi nhận kết nối LAN, cấp UID và trả hồ sơ. Chữ Việt có dấu đã hiển thị ở cả đăng nhập và các nhãn sảnh. Ảnh đối chiếu nằm trong analysis/device/pc-client-authenticated.png.

HeroPresets lấy bộ trang bị native khi thiếu cấu hình server để người chơi và bot có đề cử. BattleEquipment ghi trạng thái bộ đồ, yêu cầu mua, vàng và inventory trước/sau khi thực thi. Log trên Galaxy A12 xác nhận cả chín bot mua được món đầu tiên. Người chơi mua nhanh món 1411, vàng giảm từ 300 xuống 50 và inventory nhận 1411x1. Nút Chơi cùng bạn ẩn trong trận và khu vực mua nhanh nhận thao tác. Ảnh battle-overlay-verified.png và log battle-equipment-verified.log được lưu trong analysis/device. Bộ hướng dẫn game-data có 198 bộ cho 66 tướng và 195 biến thể ngọc native. Phù hiệu đời mới cần triển khai thêm tài nguyên và UI trong client này.

Kiểm tra Android 10, 11, 13 và 14, trận nhiều điện thoại, phục hồi trận, chống desync, rank và toàn bộ menu của game vẫn cần xác nhận riêng. Các kết quả chạy thực tế trên Galaxy A12 được lưu trong analysis/device.
