# aov-2018-client — Arena of Valor 2018 / Liên Quân Mobile
AoV 2018 Clients with Client and Server, you may need compile it by yourself

## English overview

Arena of Valor (AoV), also known as Liên Quân Mobile in Vietnam and RoV in Thailand, version **1.19.1.1**. This project provides a self-hosted Node.js/TypeScript game server for PC and VPS, Android client compatibility patches, LAN multiplayer support, Vietnamese localization, and a React dashboard built with shadcn/ui.

The PC host manages SQLite accounts, authentication, rooms, bots, matchmaking, friends, chat, match history, and lockstep frame relay. The Android Unity client runs battle simulation, AI, and rendering. The supplied native libraries use ARM32, and Vietnamese localization currently covers part of the game's text.

Vietnamese instructions below cover Windows setup, Linux VPS hosting, Android APK builds, equipment and arcana presets, and the current implementation status.

[Chạy host](#chạy-nhanh-host) · [Kết nối điện thoại](#kết-nối-điện-thoại) · [Chạy trên VPS](#chạy-trên-vps) · [Build APK](#build-apk-từ-source) · [Chức năng và giới hạn](#chức-năng-và-giới-hạn-hiện-tại)

## Tổng quan

Host TCP bằng Node.js và TypeScript cho client AOV 1.19.1.1, kèm mã vá APK để nhập địa chỉ PC, đăng nhập, quản lý phòng và hiển thị tiếng Việt.

Dự án được dựng từ giao thức của hai APK được cung cấp, gồm bản Private VPS và bản Offline Local. PC quản lý tài khoản, phiên đăng nhập, phòng, ghép trận, dữ liệu xã hội và lịch phát frame. Unity trên Android chạy mô phỏng chiến đấu, AI và hiển thị game.

Bản vá đặt mục tiêu render mặc định 60 FPS. Các lệnh đặt mức FPS chơi thông thường được chuyển sang 60, các mức thấp dùng khi ứng dụng tạm nghỉ vẫn được giữ. FPS thực tế phụ thuộc phần cứng và tải của cảnh.

## Chạy nhanh host

Yêu cầu Node.js từ **22.13.0** trở lên và npm. Phiên phát triển đã chạy trên Windows với Node.js 22.23.5. Host dùng thư viện chuẩn Node.js, gồm TCP, HTTP, crypto và SQLite.

~~~powershell
git clone https://github.com/nekoo-moe/aov-2018-client.git
cd aov-2018-client/host
npm ci
npm run build
npm run start:pc
~~~

| Dịch vụ | Địa chỉ mặc định khi dùng start:pc |
| --- | --- |
| TCP game | 0.0.0.0:6631 |
| Bảng điều khiển | http://127.0.0.1:6630 |
| API trạng thái | http://127.0.0.1:6630/api/status |
| SQLite | host/data/aov.sqlite3 |

Bảng điều khiển dùng React, Tailwind CSS và shadcn/ui. Trang tổng quan hiển thị số người chơi, phòng và địa chỉ kết nối. Mục Thông tin nâng cao chứa hàng đợi, frame, tải trận, cấu hình tiến trình và lưu lượng. Nút sao chép lấy cả IPv4 và cổng, ưu tiên địa chỉ LAN riêng khi PC có nhiều card mạng. HTTP dashboard bind vào loopback của PC.

Lệnh npm start giữ cổng TCP 6629 để tương thích cách chạy host ban đầu. Lệnh npm run start:pc chọn 6631, cùng cổng mặc định của giao diện APK mới.

## Kết nối điện thoại

1. Cho PC và điện thoại vào cùng mạng LAN hoặc Wi-Fi.
2. Mở dashboard trên PC và lấy địa chỉ LAN cùng cổng TCP, rồi nhập địa chỉ đó trên điện thoại. Bản cài mới yêu cầu nhập địa chỉ máy chủ. Địa chỉ đã lưu từ phiên trước được dùng cho các lần đăng nhập sau.
3. Cài AOV_PC_Viet_1.19.1.1_compat1.apk sau khi build theo hướng dẫn bên dưới.
4. Mở ứng dụng AOV PC Việt, cấp quyền lưu trữ được hỏi và chờ giải nén tài nguyên.
5. Nhập IPv4:port vào màn hình đăng nhập, rồi đăng ký hoặc đăng nhập tài khoản.
6. Trong sảnh, mở PC · Đã kết nối để tạo phòng, nhập mã phòng, xem danh sách hoặc bắt đầu trận.

Đổi địa chỉ máy chủ xóa token đăng nhập đã lưu. Socket của client dùng IPv4 dạng số. Các điện thoại chơi cùng nhau cần nhập cùng địa chỉ máy chủ.

Ghép trận thường chờ đủ số người cho hai phe và giữ tổ đội cùng phe. Để thử một người, tạo phòng và bấm Bắt đầu trận. Host tự thêm bot vào các ghế trống. Giao diện PC tạo phòng trên bản đồ 20011, loại bản đồ 1.

Mã vá chuyển lối vào đấu với máy của DLL sang tạo và bắt đầu phòng trên PC. Độ khó AI đi qua trường ai_level trong các gói tạo phòng, chọn tướng và tải trận. Luồng này đã vào trận trên Galaxy A12 với một người và chín bot, dashboard ghi nhận phòng ở giai đoạn fight cùng frame tăng. Log native xác nhận cả chín bot đã mua món đầu tiên. Mua nhanh của người chơi cũng trừ vàng và thêm món vào inventory.

Có thể cài và mở bằng ADB khi điện thoại đã cho phép USB debugging.

~~~powershell
adb devices
adb install -r AOV_PC_Viet_1.19.1.1_compat1.apk
adb shell am start -W -n com.garena.game.kgsam.offline.compat/com.garena.game.kgtw.SGameActivity
~~~

Mã ứng dụng của bản vá là com.garena.game.kgsam.offline.compat. Bản này dùng khóa ký phát triển riêng và có thể cài cùng bản Offline gốc. Thư mục android-compat/keys lưu khóa dùng cho các lần cập nhật tiếp theo trên máy build.

## Cấu hình host

Chạy các ví dụ trong thư mục host.

~~~powershell
node dist/main.js --bind 0.0.0.0 --port 6631 --dashboard-port 6630
node dist/main.js --port 6631 --database ./data/test.sqlite3
node dist/main.js --port 6631 --tick-ms 66 --pick-seconds 60 --load-seconds 120
node dist/main.js --port 6631 --no-dashboard
~~~

| Tùy chọn | Mặc định | Ý nghĩa |
| --- | --- | --- |
| --bind | 0.0.0.0 | Địa chỉ TCP lắng nghe |
| --port | 6629 | Cổng TCP, được start:pc đổi thành 6631 |
| --database | host/data/aov.sqlite3 | Tệp dữ liệu SQLite |
| --tick-ms | 66 | Khoảng thời gian phát frame |
| --pick-seconds | 60 | Thời hạn chọn tướng |
| --load-seconds | 120 | Thời hạn tải trận |
| --dashboard-port | 6630 | Cổng HTTP dashboard trên 127.0.0.1 |
| --no-dashboard | false | Chạy riêng host TCP |

Nhấn Ctrl+C trong terminal để dừng host. Khi sao lưu, dừng tiến trình rồi sao chép thư mục host/data. SQLite lưu tài khoản, hash mật khẩu, hash token, bạn bè, lịch sử và dữ liệu ngọc.

### Dữ liệu tài khoản khởi đầu

Tài khoản đăng ký và tài khoản khách bắt đầu ở cấp 1, vàng/ruby/quân huy bằng 0, rank ban đầu và trang ngọc trống. Mặc định PC cấp quyền sở hữu toàn bộ 66 tướng được bộ tài nguyên hỗ trợ và 402 ID cấu hình trang phục native, bao gồm ngoại hình gốc. Client kiểm tra tài nguyên mô hình trước khi hiển thị trang phục. Lần kiểm tra catalog trên thiết bị ghi nhận 198 mục đủ tài nguyên. Số ID được cấp quyền và số trang phục có thể hiển thị phụ thuộc phạm vi tài nguyên trong APK.

Tất cả 10 phép phù trợ native được mở sẵn bằng trường talent_unlock_level mặc định 19 trong hồ sơ SQLite trên PC. Khi nâng cấp database cũ, host tự thêm cột này cho tài khoản hiện có. Client dùng giá trị này cho điều kiện mở phù trợ trong danh sách sảnh, mô tả và chọn phép trước trận. Cấp tài khoản và cấp PvP vẫn lấy từ các trường level và pvp_level. Bản vá client GetTalentUnlockLevel cần được build và cài cập nhật để đọc trường mới. Danh sách phép hợp lệ cho từng bản đồ tiếp tục lấy từ cấu hình native.

Client giữ cờ bỏ qua tutorial của lớp tương thích để vào sảnh PC trực tiếp. Các giới hạn tính năng theo cấp vẫn dùng cấp tài khoản.

Lần mở cơ sở dữ liệu cũ đầu tiên áp dụng migration player_defaults_v1 để đặt tiền, tiến độ, rank, lịch sử và các trang ngọc mẫu về ban đầu. Username, mật khẩu, token, UID, tên hiển thị và danh sách bạn bè được giữ. Migration lịch sử starter_heroes_v1 cấp sáu tướng khởi đầu. Migration full_ownership_v1 tiếp tục gộp toàn bộ tướng và ID trang phục ở trên vào quyền sở hữu của tài khoản hiện có, chỉ cập nhật hai cột owned_heroes và owned_skins. Mỗi migration chỉ chạy một lần, các lần khởi động tiếp theo đọc tiến độ đã lưu. Quyền sở hữu được quản lý trong SQLite trên PC và gửi khi đăng nhập. Đăng nhập lại để client nhận thay đổi.

DLL nhận tiền, cấp và quyền sở hữu từ hồ sơ PC, đồng thời khởi tạo lại cache native tương ứng. Mua tướng, trang phục, ngọc và cấp phần thưởng từ lobby cần thêm xử lý giao dịch trên host. Nút mua hiện thông báo yêu cầu tính năng này. Vàng và mua trang bị trong trận dùng hệ thống chiến đấu riêng của client.

Host dùng scrypt với salt cho mật khẩu và SHA-256 cho token. Mỗi tài khoản có một phiên online, đăng nhập mới thay thế phiên trước. Token được đổi sau lần đăng nhập thành công.

### Chạy trên VPS

Host dùng các API Node.js hỗ trợ Windows và Linux. Trên VPS đã có Node.js phù hợp, lấy source, chạy npm ci và npm run build trong host, sau đó chạy tiến trình sau.

~~~sh
node dist/main.js --bind 0.0.0.0 --port 6631 --no-dashboard
~~~

Cấu hình mạng của VPS cần cho phép TCP 6631 từ các thiết bị chơi. Nhập IPv4 của VPS cùng cổng đó trên điện thoại. Có thể dùng trình quản lý tiến trình sẵn có của máy để duy trì host. Dashboard chạy trên loopback và có thể xem qua kết nối chuyển tiếp cổng của môi trường quản trị đang dùng.

## Build APK từ source

Quy trình APK dùng PowerShell 7, Node.js, Python 3, .NET SDK 10, JDK có java và keytool, Apktool 3.0.3, Android Build Tools có zipalign và apksigner.jar. Python thực hiện bước ghép ZIP của APK. Host chạy bằng Node.js và TypeScript.

### Chuẩn bị đầu vào

Đặt hai APK đầu vào vào thư mục gốc repo.

~~~text
aov-2018-client/
  AOV_Offline_Local_1.19.1.1.apk
  AOV_Private_VPS_Standalone_1.19.1.1.apk
~~~

Đặt công cụ vào các vị trí mặc định sau, hoặc truyền đường dẫn qua tham số script.

~~~text
analysis/tools/android/apktool.jar
analysis/tools/android/apksigner.jar
analysis/tools/android/zipalign.exe
~~~

Apktool có tại https://apktool.org. apksigner.jar và zipalign nằm trong Android SDK Build Tools. Giữ các DLL đi kèm zipalign của bộ Build Tools trong cùng thư mục công cụ.

### Chạy build đầy đủ

Mở PowerShell 7 tại thư mục gốc repo. Nếu java đã có trong PATH, chạy lệnh sau.

~~~powershell
./android-compat/build-apk.ps1
~~~

Có thể chỉ định bộ công cụ đang cài trên máy.

~~~powershell
./android-compat/build-apk.ps1 -Java 'C:/Program Files/Java/jdk-21/bin/java.exe' -ApktoolJar 'C:/Android/tools/apktool.jar' -ApkSignerJar 'C:/Android/Sdk/build-tools/35.0.0/lib/apksigner.jar' -Zipalign 'C:/Android/Sdk/build-tools/35.0.0/zipalign.exe'
~~~

Script thực hiện các bước sau.

1. Trích các DLL managed từ APK VPS vào analysis/apk/assets/bin/Data/Managed.
2. Giải mã tài nguyên Android và mã smali của APK Offline vào các thư mục build.
3. Vá launcher, quyền lưu trữ, application ID và metadata Android.
4. Build phần Android bằng Apktool.
5. Biên dịch AovPcClient.dll bằng các assembly tham chiếu của Unity cũ và vá DLL game bằng dnlib.
6. Tạo khóa ký phát triển trên máy nếu thư mục khóa chưa có keystore.
7. Ghép APK, căn chỉnh ZIP, ký v1/v2/v3, kiểm tra chữ ký và in SHA-256.

Đầu ra là AOV_PC_Viet_1.19.1.1_compat1.apk ở thư mục gốc. Khóa nằm ở android-compat/keys/aov-pc.p12 và mật khẩu nằm ở android-compat/keys/store-password.txt. Giữ bản sao khóa cùng mật khẩu để tiếp tục cập nhật ứng dụng đã cài.

Khi đã có các đầu vào build trung gian, có thể biên dịch lại riêng phần managed rồi đóng gói.

~~~powershell
./android-compat/build-managed.ps1
./android-compat/package-and-sign.ps1 -Java 'C:/Program Files/Java/jdk-21/bin/java.exe'
~~~

Các bản build trung gian, APK đầu vào/đầu ra, DLL, công cụ, dữ liệu tài khoản và khóa ký được quản lý ở máy phát triển. Git theo dõi mã host, helper C#, patcher, script build và tài liệu.

## Cấu trúc source

~~~text
host/
  src/main.ts              CLI và vòng đời tiến trình
  src/server.ts            TCP, tài khoản, phòng, ghép trận, frame và tính năng lobby
  src/protocol.ts          Mã lệnh, framing và kiểm tra payload
  src/store.ts             SQLite và dữ liệu tài khoản
  src/dashboard.ts         HTTP dashboard và API trạng thái
  src/verify.test.ts       Kiểm thử TCP và luồng host
  src/dashboard.test.ts    Kiểm thử dashboard
  dashboard/               React, shadcn/ui, Tailwind CSS và font Inter cục bộ
  dashboard-dist/          Giao diện được sinh khi npm run build
android-compat/
  client/                  Helper Unity C# và bản dịch
  patcher/                 Công cụ dnlib vá assembly gốc
  prepare.mjs              Vá manifest và launcher smali
  build-apk.ps1            Chuẩn bị đầu vào và build toàn bộ APK
  build-managed.ps1        Biên dịch helper và chạy patcher
  package_apk.py           Ghép và kiểm tra tài nguyên APK
  package-and-sign.ps1     Căn chỉnh, ký và kiểm tra APK
game-data/
  README.md                Hướng dẫn trang bị và chiến thuật cho 66 tướng
  hero-presets.json        198 bộ trang bị từ cấu hình client
  runes.md                 Hướng dẫn ngọc và trạng thái hỗ trợ phù hiệu
  rune-presets.json        195 biến thể ngọc, chỉ số và ID nguồn
  tools/                   Bộ đọc Databin và trình tạo hướng dẫn
analysis/
  protocol-parity.md       Đối chiếu giao thức và phần còn thiếu
  apk-report.json          Metadata APK đầu vào
~~~

## Giao thức và vòng đời trận

Mỗi gói TCP có header 5 byte, gồm độ dài payload uint32 little-endian và mã lệnh uint8. Phần lớn payload dùng JSON UTF-8. Lệnh frame và hash dùng nhị phân. Bộ nhận xử lý được gói chia nhỏ hoặc nhiều gói trong một lần đọc socket.

Vòng đời trận đi qua phòng, chọn tướng, tải bản đồ, chiến đấu và kết thúc. Host xác thực chủ phòng, chỗ ngồi và phe, sau đó phát cùng thứ tự lệnh cho các client. Mỗi tick giữ tối đa 30 command, phần dư được phát ở tick sau. Frame hash khác nhau được ghi vào log.

~~~mermaid
flowchart LR
  A[Android Unity và giao diện kết nối] <-->|TCP JSON và frame nhị phân| B[Host Node.js và TypeScript]
  B <--> C[(SQLite trên PC)]
  B --> D[Dashboard trên loopback]
  A --> E[Mô phỏng chiến đấu trong client]
~~~

Chi tiết mã lệnh và đối chiếu nằm trong [bảng parity](analysis/protocol-parity.md).

## Chức năng và giới hạn hiện tại

| Nhóm | Tình trạng |
| --- | --- |
| Đăng ký, password/token login, thay phiên | Có triển khai và kiểm thử TCP |
| Hồ sơ, bạn bè, chat, lịch sử, ngọc | Có triển khai và kiểm thử lưu qua restart |
| Phòng, chuyển ghế, bot, chuyển chủ | Có triển khai và kiểm thử TCP |
| Tổ đội và ghép trận | Có kiểm thử ghép nhóm cùng phe và hủy hàng đợi |
| Chọn tướng, tải trận, relay frame | Có kiểm thử với hai client giao thức |
| Kết quả trận | Host nhận báo cáo từ client |
| Dashboard PC | Có giao diện và kiểm thử HTTP |
| Tài nguyên tài khoản | Cấp 1, tiền bằng 0, full 66 tướng, trang phục theo catalog và 10 phép phù trợ, cache native theo hồ sơ PC |
| Trang bị gợi ý | Dùng cấu hình server hợp lệ, lấy bộ native khi server thiếu đề cử |
| Ngọc gợi ý | Có bảng native cấp I–III và giao diện xem trước, kho theo tài khoản |
| Phù hiệu đời mới | Client này cần thêm tài nguyên, UI và xử lý tương ứng |
| Tiếng Việt | Có helper, trường szVN có sẵn, nhãn thường gặp và thuật ngữ từ nguồn EN/VI được ghi nguồn |
| Android | Đã cài và vào sảnh trên Galaxy A12 Android 12 |
| ARM64 | APK hiện có native armeabi-v7a, Unity 4.7.2f1 |
| Mô phỏng độc lập trên PC | Cần engine hoặc nguồn native tương thích |

DLL dùng LocalOfflineServer để tạo các cấu trúc lobby native từ hồ sơ PC và xử lý các menu cũ. Mã vá thay phần cấp inventory test bằng dữ liệu tài khoản, chuyển nhánh đấu với máy sang phòng PC và bổ sung đề cử trang bị native cho người chơi cùng bot. Các luồng luyện tập riêng, giao dịch lobby, phần thưởng, tiến triển rank và toàn bộ menu cần đối chiếu tiếp với hành vi gốc.

Kết quả thắng thua hiện do client báo về. Host có relay frame và ghi desync, còn xác thực kết quả bằng mô phỏng riêng, snapshot và hồi phục trận là phần phát triển tiếp theo. Khi một người ngắt kết nối trong giai đoạn chọn, tải hoặc đấu, host hiện kết thúc trận và cho phe đối diện thắng.

Bản dịch hiện bao phủ giao diện kết nối/phòng và một phần nhãn game. Mô tả dài, chữ nằm trong hình và lồng tiếng cần tài nguyên Việt hóa riêng.

Bảng VietnameseTerms ghép tên EN/VI theo ID từ snapshot AVIX có commit và SHA-256 cố định. 167 mục dịch khớp 90 tên khác nhau tại 164 trong 26.892 khóa của bản EN gốc. Bảng nhãn giao diện do dự án biên soạn được áp dụng thêm. Mô tả kỹ năng, thông số và giá bán tiếp tục đọc từ tài nguyên native. Nguồn, giấy phép, trường hợp cần ngữ cảnh và lệnh tạo lại nằm trong [tài liệu nguồn tiếng Việt](game-data/vietnamese-sources.md). Việc tìm bản languageMap tiếng Việt đầy đủ vẫn còn mở.

APK cần thiết bị hỗ trợ chạy thư viện ARM32. Galaxy A12 được thử hỗ trợ cả armeabi-v7a và arm64-v8a. Build ARM64 thật cần Unity và plugin native tương thích. Android 10, 11, 13 và 14 cùng thiết bị chỉ hỗ trợ ARM64 vẫn cần kiểm tra riêng.

## Kiểm thử

~~~powershell
cd host
npm ci
npm run verify
~~~

Lần chạy gần nhất có **15/15 bài qua**. Bộ kiểm thử dùng socket TCP và HTTP thật, cơ sở dữ liệu tạm và hai client mô phỏng để kiểm tra framing, auth, đăng ký đồng thời, full quyền sở hữu tướng/trang phục và phù trợ mặc định, nâng cấp tài khoản cũ với tiến độ đã lưu, migration dữ liệu cũ, phòng/bot, độ khó AI, ghép đội, frame, kết thúc trận, dashboard và lưu dữ liệu qua restart. Payload command chiến đấu trong các bài là fixture kiểm thử giao thức.

Trên Galaxy A12 đã xác nhận cài đặt, giải nén, đăng ký/đăng nhập qua LAN, vào sảnh và hiển thị chữ Việt. Luồng đấu bot qua phòng PC đã vào trận. Log xác nhận cả chín bot và người chơi mua trang bị, với vàng giảm và inventory tăng tương ứng. Nút Chơi cùng bạn ẩn trong trận, mua nhanh nhận thao tác bình thường. Ảnh và log kiểm tra được lưu cục bộ ở analysis/device. Trận nhiều điện thoại thật, desync và hồi phục trận còn chờ xác nhận.

## Xử lý sự cố

| Hiện tượng | Kiểm tra |
| --- | --- |
| EADDRINUSE | Tiến trình đang dùng cổng TCP hoặc dashboard, đổi cổng qua CLI hoặc dừng đúng tiến trình cũ |
| Điện thoại chưa kết nối | IPv4, cùng mạng, cổng TCP, host đang chạy và luật firewall cho Node.js |
| Kẹt ở tìm trận | Dashboard cho biết số người đang chờ, phòng một người có thể bắt đầu với bot |
| APK báo chữ ký khác | Dùng lại keystore đã ký bản đang cài |
| Thiếu java hoặc keytool | Cài JDK và truyền đúng đường dẫn Java vào script |
| Cài APK trên thiết bị ARM64-only thất bại | Kiểm tra danh sách ABI của thiết bị bằng adb shell getprop ro.product.cpu.abilist |
| Cần làm sạch dữ liệu thử host | Dừng host rồi chọn một đường dẫn --database mới |

## Hướng dẫn tướng và ngọc

[Bộ hướng dẫn trang bị](game-data/README.md) có ba bộ gợi ý và ghi chú chiến thuật cho từng tướng. Phạm vi 66 tướng được đối chiếu với cấu hình và tài nguyên actor trong APK. 198 bộ dùng đúng thứ tự ID món trong RecommendEquipInBattle. [Hướng dẫn ngọc](game-data/runes.md) liên kết 65 nhóm native, 195 biến thể cấp I–III và 46 định nghĩa ngọc. JSON lưu nguồn, SHA-256, chỉ số và các tên đối chiếu do dự án bổ sung.

Mẫu đầy đủ gồm 10 viên mỗi màu, tổng 30 viên. Tài khoản bắt đầu với các ô mở theo cấp và kho ngọc thực tế. Mục Recommended cho xem trước bộ mẫu. Hệ phù hiệu đời mới cần triển khai thêm trong client này. Các bảng enchant cũ được đối chiếu trong tài liệu ngọc.
