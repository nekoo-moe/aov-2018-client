# Ngọc gợi ý cho AOV 1.19.1.1

Tập mẫu này dùng bảng ngọc gốc trong APK được cung cấp, bao phủ 66 tướng có tài nguyên nhân vật cùng cấu hình trang bị và ngọc. Có 65 bộ gợi ý theo ID cấu hình, mỗi bộ có ba mức ngọc 1, 2, 3. Omen và Toro cùng tham chiếu nhóm ngọc gốc 105.

Tệp dữ liệu chứa đầy đủ 195 biến thể và 46 loại ngọc có tên, ID, chỉ số mỗi viên và tổng chỉ số của trang 30 viên. Tên ngọc giữ nguyên tiếng Anh của gói EN_Garena_SG trong APK để có thể đối chiếu trên giao diện. [Mở dữ liệu đầy đủ](rune-presets.json)

## Cách dùng trong game

Mở mục Ngọc, chuyển sang tab Recommended, chọn tướng rồi chọn Arcana Level 1, 2 hoặc 3. Mỗi mẫu đầy đủ gồm 10 viên đỏ, 10 viên tím và 10 viên xanh. Xem số lượng đã sở hữu trước khi gắn ngọc vào trang.

Tài khoản mới bắt đầu ở cấp 1, có 0 viên ngọc và trang ngọc trống. Ô số 1 mở ở cấp 1. Các ô tiếp theo mở dần theo cấp tài khoản, ô cuối cùng mở ở cấp 30. Mẫu 30 viên là mục tiêu để xem trước. Chọn cấp 1 hoặc 2 khi đã có các viên tương ứng trong kho, và chuyển dần sang cấp 3 theo số lượng thực tế.

Trong dữ liệu, màu giao diện tiếng Việt được ghi là đỏ, tím, xanh. Enum gốc của client giữ tên RED, YELLOW, BLUE với mã lần lượt 1, 2, 3. Các ID và kiểm tra tương thích ô vẫn dùng mã gốc.

## Mẫu ngọc cấp 3 theo vai trò

Các mẫu dưới đây lấy nguyên ba loại ngọc trong đề xuất gốc của tướng đại diện. Mỗi ô ghi số lượng, tên ngọc và ID.

| Vai trò | Tướng | Đỏ | Tím | Xanh |
|---|---|---|---|---|
| Đỡ đòn | Mina | 10 × Indomitable · 1512 | 10 × Colossus · 2501 | 10 × Valiance · 3509 |
| Đấu sĩ | Arthur | 10 × Indomitable · 1512 | 10 × Assassinate · 2517 | 10 × Valiance · 3509 |
| Sát thủ | Nakroth | 10 × Obliterate · 1503 | 10 × Tyrant · 2506 | 10 × Skewer · 3514 |
| Pháp sư | Krixi | 10 × Enlightened · 1501 | 10 × Devour · 2512 | 10 × Focus · 3516 |
| Xạ thủ | Violet | 10 × Blitz · 1520 | 10 × Assassinate · 2517 | 10 × Skewer · 3514 |
| Trợ thủ | Lumburr | 10 × Indomitable · 1512 | 10 × Colossus · 2501 | 10 × Focus · 3516 |

## Chỉ số mỗi viên cấp 3

| Màu | Ngọc | ID | Chỉ số PvP mỗi viên |
|---|---|---|---|
| Đỏ | Enlightened | 1501 | +5.3 công phép |
| Đỏ | Obliterate | 1503 | +3.2 công vật lý |
| Đỏ | Onslaught | 1504 | +2 công vật lý, +3.6 xuyên giáp |
| Đỏ | Bloodlust | 1505 | +2.5 công vật lý, +0.5% hút máu |
| Đỏ | Rampage | 1510 | +0.7% tỷ lệ chí mạng, +3.6% sát thương chí mạng |
| Đỏ | Indomitable | 1512 | +1% tốc đánh, +33.7 máu tối đa, +2.3 giáp |
| Đỏ | Violate | 1514 | +4.2 công phép, +2.4 xuyên giáp phép |
| Đỏ | Blitz | 1520 | +1.6% tốc đánh, +0.5% tỷ lệ chí mạng |
| Tím | Colossus | 2501 | +75 máu tối đa |
| Tím | Sap | 2503 | +1.6% hút máu phép |
| Tím | Tyrant | 2506 | +0.5% tỷ lệ chí mạng, +60 máu tối đa |
| Tím | Devour | 2512 | +2.4 công phép, +1% hút máu phép |
| Tím | Assassinate | 2517 | +1.6 công vật lý, +1% tốc chạy |
| Tím | Guerrilla | 2520 | +1% tốc đánh, +1% tốc chạy |
| Xanh | Mythril | 3503 | +5 giáp, +5 giáp phép |
| Xanh | Valiance | 3509 | +37.5 máu tối đa, +0.6% giảm hồi chiêu |
| Xanh | Hex | 3511 | +2.4 công phép, +0.7% giảm hồi chiêu |
| Xanh | Skewer | 3514 | +0.9 công vật lý, +6.4 xuyên giáp |
| Xanh | Focus | 3516 | +1% giảm hồi chiêu |

Indomitable, ID 1512, có lỗi mô tả trong gói tiếng Anh gốc. Bảng số liệu astFuncEftList dùng RES_FUNCEFT_ATKSPDADD cho hiệu ứng đầu tiên, cho tốc đánh +1%. Các chỉ số trong hướng dẫn được đọc từ bảng số liệu mà client dùng để dựng thuộc tính ngọc.

## Gợi ý cấp 3 cho từng tướng

Mỗi tên ngọc dưới đây có số lượng 10. Dữ liệu JSON kèm cả lựa chọn cấp 1 và 2 cho từng tướng.

| ID tướng | Tướng | Đỏ ×10 | Tím ×10 | Xanh ×10 |
|---|---|---|---|---|
| 105 | Toro | Bloodlust | Colossus | Mythril |
| 106 | Krixi | Enlightened | Devour | Focus |
| 107 | Zephys | Indomitable | Assassinate | Valiance |
| 108 | Gildur | Enlightened | Colossus | Focus |
| 109 | Veera | Enlightened | Devour | Focus |
| 110 | Kahlii | Enlightened | Devour | Focus |
| 111 | Violet | Blitz | Assassinate | Skewer |
| 112 | Yorn | Onslaught | Assassinate | Skewer |
| 113 | Chaugnar | Enlightened | Colossus | Mythril |
| 114 | Omega | Bloodlust | Colossus | Mythril |
| 115 | Jinna | Violate | Sap | Hex |
| 116 | Butterfly | Obliterate | Tyrant | Skewer |
| 117 | Ormarr | Indomitable | Assassinate | Valiance |
| 118 | Alice | Enlightened | Devour | Focus |
| 119 | Mganga | Enlightened | Devour | Focus |
| 120 | Mina | Indomitable | Colossus | Valiance |
| 123 | Maloch | Indomitable | Assassinate | Valiance |
| 124 | Ignis | Enlightened | Devour | Focus |
| 126 | Arduin | Indomitable | Assassinate | Valiance |
| 127 | Azzen'Ka | Enlightened | Devour | Focus |
| 128 | Lu Bu | Indomitable | Assassinate | Valiance |
| 129 | Zanis | Indomitable | Assassinate | Valiance |
| 130 | Airi | Obliterate | Tyrant | Skewer |
| 131 | Murad | Blitz | Assassinate | Skewer |
| 133 | Valhein | Blitz | Assassinate | Skewer |
| 134 | Skud | Indomitable | Assassinate | Valiance |
| 135 | Thane | Bloodlust | Colossus | Mythril |
| 136 | Ilumia | Enlightened | Devour | Focus |
| 139 | Kil'Groth | Indomitable | Assassinate | Valiance |
| 140 | Superman | Bloodlust | Colossus | Mythril |
| 141 | Lauriel | Enlightened | Devour | Focus |
| 142 | Natalya | Enlightened | Devour | Focus |
| 144 | Taara | Indomitable | Assassinate | Valiance |
| 146 | Zill | Enlightened | Devour | Focus |
| 148 | Preyta | Enlightened | Devour | Focus |
| 149 | Xeniel | Indomitable | Colossus | Valiance |
| 150 | Nakroth | Obliterate | Tyrant | Skewer |
| 152 | Diao Chan | Enlightened | Devour | Focus |
| 153 | Batman | Onslaught | Assassinate | Skewer |
| 156 | Aleister | Enlightened | Devour | Focus |
| 157 | Raz | Enlightened | Devour | Focus |
| 162 | Kriknak | Blitz | Assassinate | Skewer |
| 163 | Ryoma | Indomitable | Assassinate | Valiance |
| 166 | Arthur | Indomitable | Assassinate | Valiance |
| 167 | Wukong | Rampage | Tyrant | Skewer |
| 168 | Lumburr | Indomitable | Colossus | Focus |
| 169 | Slimz | Blitz | Assassinate | Skewer |
| 170 | Moren | Indomitable | Assassinate | Valiance |
| 171 | Cresht | Indomitable | Assassinate | Valiance |
| 173 | Fennik | Blitz | Assassinate | Skewer |
| 174 | The Joker | Rampage | Tyrant | Skewer |
| 175 | Grakk | Enlightened | Colossus | Mythril |
| 177 | Lindis* | Blitz | Assassinate | Skewer |
| 180 | Max* | Indomitable | Guerrilla | Valiance |
| 184 | Payna | Enlightened | Devour | Focus |
| 186 | TeeMee* | Enlightened | Colossus | Mythril |
| 187 | Arum* | Enlightened | Colossus | Mythril |
| 190 | Tulen* | Violate | Devour | Focus |
| 501 | Tel'Annas | Blitz | Assassinate | Skewer |
| 502 | Astrid | Onslaught | Colossus | Skewer |
| 503 | Zuka | Rampage | Tyrant | Focus |
| 504 | Wonder Woman | Indomitable | Guerrilla | Valiance |
| 506 | Omen* | Bloodlust | Colossus | Mythril |
| 507 | The Flash* | Violate | Devour | Hex |
| 508 | Wisp* | Rampage | Tyrant | Skewer |
| 510 | Liliana* | Enlightened | Devour | Focus |

* Tên hiển thị được biên tập theo nhận diện tướng từ tài nguyên của APK cho các bản ghi có tên nội bộ thiếu hoặc khác tên quen dùng. JSON giữ nativeLocalizedName và sourceNameKey để đối chiếu. Các tên này gồm Lindis, Max, TeeMee, Arum, Tulen, Omen, The Flash, Wisp và Liliana.

## Phù hiệu và phép bổ trợ

Client 1.19.1.1 này chưa có hệ thống phù hiệu hiện đại để chọn trong màn hình chuẩn bị trận. Hệ thống có sẵn gồm ngọc Arcana/Symbol và phép bổ trợ. Phần phù hiệu trong dữ liệu được đánh dấu unavailable_in_this_client.

GameDataMgr.LoadDataBin nạp các bảng Symbol, SymbolRecmd, SymbolPos và HeroSymbol. CSymbolRecommendController đọc dwSymbolRcmdID của tướng rồi hiển thị các mức 1, 2, 3. COMDT_ACNT_SYMBOLINFO lưu trang ngọc và lựa chọn đề xuất. Các cấu trúc ResEnchantInfo và CSPKG_CMD_EQUIPENCHANT còn lưu trong assembly phục vụ mô hình cường hóa trang bị cũ, với bWearPos và bEnchantPos. Luồng nạp dữ liệu của bản này không có bảng phù hiệu hiện đại.

## Đối chiếu nguồn và cách trích xuất

Các bảng nhị phân được lấy từ thư mục Resources mà chính client trích xuất từ APK đã cung cấp. Công cụ ExtractNative trong thư mục tools dùng lớp ResData gốc của Assembly-CSharp-firstpass.dll. Công cụ bỏ qua đầu bảng 140 byte, đọc độ dài bản ghi, gọi unpack ở chế độ little endian và kiểm tra toàn bộ byte của từng bản ghi đã được tiêu thụ.

| Nguồn trong Resources | Lớp gốc | Số bản ghi |
|---|---|---|
| Databin/Client/Item/Symbol.bytes | ResSymbolInfo | 365 |
| Databin/Client/Item/SymbolRecmd.bytes | ResSymbolRcmd | 402 |
| Databin/Client/Item/SymbolPos.bytes | ResSymbolPos | 30 |
| Databin/Client/Item/HeroSymbol.bytes | ResHeroSymbolLvl | 30 |
| Languages/EN_Garena_SG/languageMap.txt | Localization | Tên ngọc gốc |

Mã SHA-256, kích thước nguồn, ID cấu hình và giá trị số nguyên gốc có trong rune-presets.json. Danh sách tướng theo tài nguyên đóng gói được đối chiếu với hero-presets.json.

Chỉ số PvP đọc từ astFuncEftList. Giá trị phẳng chia 100. Các hiệu ứng phần trăm dùng bValType 0 chia 10000, riêng bValType 1 chia 100. Quy tắc này theo CSymbolSystem.GetSymbolAttString và CUICommonSystem.GetFuncEftDesc với bValueExpand=true. Tổng chỉ số của mẫu cộng 10 viên mỗi màu.

CSymbolMakeController.RefreshSymbolItem dựng phần xem trước từ ResSymbolInfo, đồng thời đọc số lượng trong kho và trạng thái sở hữu. Tập mẫu trong hướng dẫn được dùng để tham khảo, và thao tác gắn ngọc cần kiểm tra kho cùng trạng thái mở ô.
