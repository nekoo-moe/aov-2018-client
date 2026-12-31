# Trang bị cho toàn bộ tướng có tài nguyên trong AOV 1.19.1.1

Bộ dữ liệu bao phủ **66 tướng**, **198 bộ trang bị** và **49 món được sử dụng**. Mỗi tướng có ba bộ gồm sáu ID trang bị theo đúng thứ tự trong bảng RecommendEquipInBattle của APK được cung cấp. Hướng dẫn chiến thuật và các tên Việt do dự án biên soạn.

Danh sách dùng đồng thời dữ liệu tướng, trang phục gốc và tài nguyên actor của APK. Có 165 bản ghi trong hero.bytes, 126 bản ghi thỏa ID từ 100 đến 599, nghề từ 1 đến 6 và có trang phục gốc. Trong nhóm này, 66 đường dẫn actor khớp manifest tài nguyên. Phụ lục JSON ghi lại 60 bản ghi còn lại để việc kiểm tra phạm vi có thể lặp lại.

Các tên Lindis, Max, TeeMee, Arum, Tulen, Omen, The Flash, Wisp và Liliana là tên AOV quen thuộc do dự án gắn cho mã tướng của tài nguyên. Bảng ngôn ngữ EN đi kèm đang chứa 0, tên thử nghiệm hoặc cách viết khác ở chín mã này. JSON lưu cả tên nguồn, mã nội bộ và nguồn đặt tên để đối chiếu.

## Cách dùng

Chọn tướng trong mục lục, đối chiếu vai trò và đọc ba mục đích của bộ trang bị. Dãy mũi tên biểu diễn sáu ô đề cử theo thứ tự nguồn. Chọn bộ phù hợp nhiệm vụ của mình và nguồn sát thương bên kia. Một số bộ giữ trang bị rừng cấp hai theo cấu hình gốc.

Các bộ có ghi Trừng trị chứa món yêu cầu phép bổ trợ này trong cấu hình client. Vàng trong bảng là tổng giá mua đầy đủ của sáu món, dùng để so quy mô trang bị. Giá nâng cấp trong trận còn phụ thuộc các mảnh đã sở hữu.

Mỗi tướng liên kết bảng ngọc native-symbol tương ứng trong [hướng dẫn ngọc](runes.md) và [dữ liệu ngọc](rune-presets.json). Cấp III là bộ mẫu, dữ liệu ngọc có thêm cấp I và II để đối chiếu. Hệ thống phù hiệu của các bản Liên Quân đời sau có trạng thái hỗ trợ trong hướng dẫn ngọc theo kết quả kiểm tra client này.

Các ghi chú chiến thuật là hướng dẫn khởi đầu dựa trên vai trò và cơ chế tướng. Các bộ trang bị là đề cử đi kèm bản client, có thể điều chỉnh trong trận theo đội hình và tình hình thực tế.

## Mục lục tướng

| ID | Tướng | Vai trò chính | Bảng ngọc |
| --- | --- | --- | --- |
| 105 | [Toro](#tuong-105) | Đỡ đòn | native-symbol-105 |
| 106 | [Krixi](#tuong-106) | Pháp sư | native-symbol-106 |
| 107 | [Zephys](#tuong-107) | Đấu sĩ | native-symbol-107 |
| 108 | [Gildur](#tuong-108) | Đỡ đòn | native-symbol-108 |
| 109 | [Veera](#tuong-109) | Pháp sư | native-symbol-109 |
| 110 | [Kahlii](#tuong-110) | Pháp sư | native-symbol-110 |
| 111 | [Violet](#tuong-111) | Xạ thủ | native-symbol-111 |
| 112 | [Yorn](#tuong-112) | Xạ thủ | native-symbol-112 |
| 113 | [Chaugnar](#tuong-113) | Trợ thủ | native-symbol-113 |
| 114 | [Omega](#tuong-114) | Đỡ đòn | native-symbol-114 |
| 115 | [Jinna](#tuong-115) | Pháp sư | native-symbol-115 |
| 116 | [Butterfly](#tuong-116) | Sát thủ | native-symbol-116 |
| 117 | [Ormarr](#tuong-117) | Đấu sĩ | native-symbol-117 |
| 118 | [Alice](#tuong-118) | Trợ thủ | native-symbol-118 |
| 119 | [Mganga](#tuong-119) | Pháp sư | native-symbol-119 |
| 120 | [Mina](#tuong-120) | Đỡ đòn | native-symbol-120 |
| 123 | [Maloch](#tuong-123) | Đấu sĩ | native-symbol-123 |
| 124 | [Ignis](#tuong-124) | Pháp sư | native-symbol-124 |
| 126 | [Arduin](#tuong-126) | Đấu sĩ | native-symbol-126 |
| 127 | [Azzen'Ka](#tuong-127) | Pháp sư | native-symbol-127 |
| 128 | [Lu Bu](#tuong-128) | Đấu sĩ | native-symbol-128 |
| 129 | [Zanis](#tuong-129) | Đấu sĩ | native-symbol-129 |
| 130 | [Airi](#tuong-130) | Đấu sĩ | native-symbol-130 |
| 131 | [Murad](#tuong-131) | Sát thủ | native-symbol-131 |
| 133 | [Valhein](#tuong-133) | Xạ thủ | native-symbol-133 |
| 134 | [Skud](#tuong-134) | Đấu sĩ | native-symbol-134 |
| 135 | [Thane](#tuong-135) | Đỡ đòn | native-symbol-135 |
| 136 | [Ilumia](#tuong-136) | Pháp sư | native-symbol-136 |
| 139 | [Kil'Groth](#tuong-139) | Đấu sĩ | native-symbol-139 |
| 140 | [Superman](#tuong-140) | Đấu sĩ | native-symbol-140 |
| 141 | [Lauriel](#tuong-141) | Pháp sư | native-symbol-141 |
| 142 | [Natalya](#tuong-142) | Pháp sư | native-symbol-142 |
| 144 | [Taara](#tuong-144) | Đỡ đòn | native-symbol-144 |
| 146 | [Zill](#tuong-146) | Pháp sư | native-symbol-146 |
| 148 | [Preyta](#tuong-148) | Pháp sư | native-symbol-148 |
| 149 | [Xeniel](#tuong-149) | Đỡ đòn | native-symbol-149 |
| 150 | [Nakroth](#tuong-150) | Sát thủ | native-symbol-150 |
| 152 | [Diao Chan](#tuong-152) | Pháp sư | native-symbol-152 |
| 153 | [Batman](#tuong-153) | Sát thủ | native-symbol-153 |
| 156 | [Aleister](#tuong-156) | Pháp sư | native-symbol-156 |
| 157 | [Raz](#tuong-157) | Pháp sư | native-symbol-157 |
| 162 | [Kriknak](#tuong-162) | Sát thủ | native-symbol-162 |
| 163 | [Ryoma](#tuong-163) | Đấu sĩ | native-symbol-163 |
| 166 | [Arthur](#tuong-166) | Đấu sĩ | native-symbol-166 |
| 167 | [Wukong](#tuong-167) | Sát thủ | native-symbol-167 |
| 168 | [Lumburr](#tuong-168) | Trợ thủ | native-symbol-168 |
| 169 | [Slimz](#tuong-169) | Xạ thủ | native-symbol-169 |
| 170 | [Moren](#tuong-170) | Xạ thủ | native-symbol-170 |
| 171 | [Cresht](#tuong-171) | Đỡ đòn | native-symbol-171 |
| 173 | [Fennik](#tuong-173) | Xạ thủ | native-symbol-173 |
| 174 | [The Joker](#tuong-174) | Xạ thủ | native-symbol-174 |
| 175 | [Grakk](#tuong-175) | Đỡ đòn | native-symbol-175 |
| 177 | [Lindis](#tuong-177) | Xạ thủ | native-symbol-177 |
| 180 | [Max](#tuong-180) | Đỡ đòn | native-symbol-180 |
| 184 | [Payna](#tuong-184) | Trợ thủ | native-symbol-184 |
| 186 | [TeeMee](#tuong-186) | Trợ thủ | native-symbol-186 |
| 187 | [Arum](#tuong-187) | Đỡ đòn | native-symbol-187 |
| 190 | [Tulen](#tuong-190) | Pháp sư | native-symbol-190 |
| 501 | [Tel'Annas](#tuong-501) | Xạ thủ | native-symbol-501 |
| 502 | [Astrid](#tuong-502) | Đấu sĩ | native-symbol-502 |
| 503 | [Zuka](#tuong-503) | Đấu sĩ | native-symbol-503 |
| 504 | [Wonder Woman](#tuong-504) | Đấu sĩ | native-symbol-504 |
| 506 | [Omen](#tuong-506) | Đấu sĩ | native-symbol-105 |
| 507 | [The Flash](#tuong-507) | Pháp sư | native-symbol-507 |
| 508 | [Wisp](#tuong-508) | Xạ thủ | native-symbol-508 |
| 510 | [Liliana](#tuong-510) | Pháp sư | native-symbol-510 |

## Các bộ trang bị

<a id="tuong-105"></a>

### Toro · 105

Đỡ đòn. Bảng ngọc native-symbol-105, mẫu cấp III.

Toro cần sức chống chịu để dùng các lần hất tung giữa đội hình địch. Đi cùng đồng đội gây sát thương và mua giáp hoặc kháng phép theo nguồn sát thương đang áp đảo.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu | Áo choàng thần Ra → Giày hộ vệ → Giáp Gaia → Khiên huyền thoại → Khiên thất truyền → Giáp hộ mệnh | 11130 |
| 2 | Chống chịu | Áo choàng thần Ra → Giày kiên cường → Huân chương Troy → Khiên huyền thoại → Khiên thất truyền → Giáp hộ mệnh | 11380 |
| 3 | Khống chế / Sát thương | Thương Longinus → Giày hộ vệ → Áo choàng thần Ra → Áo choàng băng giá → Kiếm Muramasa → Giáp hộ mệnh | 10950 |

<a id="tuong-106"></a>

### Krixi · 106

Pháp sư. Bảng ngọc native-symbol-106, mẫu cấp III.

Krixi cấu rỉa trước khi mở giao tranh rồi dùng hất tung để tạo cơ hội tung sát thương diện rộng. Giữ vị trí sau tuyến đầu, chọn bộ có chống chịu khi thường xuyên bị sát thủ áp sát.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Trượng bùng nổ → Giày thuật sĩ → Vương miện Hecate → Trượng băng → Trượng hỗn mang → Giáp hộ mệnh | 11130 |
| 2 | Chống chịu / Sát thương | Ngọc đại pháp sư → Giày hộ vệ → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12050 |
| 3 | Chống chịu / Sát thương theo thời gian | Ngọc đại pháp sư → Giày kiên cường → Vương miện Hecate → Trượng băng → Trượng hỗn mang → Giáp hộ mệnh | 11070 |

<a id="tuong-107"></a>

### Zephys · 107

Đấu sĩ / Sát thủ. Bảng ngọc native-symbol-107, mẫu cấp III.

Zephys phù hợp những pha tiếp cận rồi rút ra bằng kỹ năng cơ động. Bộ đi rừng cần Trừng trị, còn bộ đấu sĩ giúp bám giao tranh khi đội cần thêm người chịu sát thương.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Thương Longinus → Giày hộ vệ → Áo choàng băng giá → Giáp Gaia → Khiên thất truyền → Giáp hộ mệnh | 11080 |
| 2 | Đi rừng | Rìu Leviathan → Giày hộ vệ → Thương Longinus → Áo choàng băng giá → Giáp Gaia → Khiên thất truyền | 10340 |
| 3 | Dồn sát thương | Rìu Leviathan → Giày hộ vệ → Thương Longinus → Áo choàng băng giá → Giáp thống khổ → Nanh Fenrir | 11170 |

<a id="tuong-108"></a>

### Gildur · 108

Đỡ đòn / Pháp sư. Bảng ngọc native-symbol-108, mẫu cấp III.

Gildur tận dụng khống chế để mở góc cho đồng đội và kết hợp sát thương phép ở cự ly gần. Theo dõi năng lượng, giữ đủ chống chịu để hoàn tất chuỗi kỹ năng khi lao vào.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Ngọc đại pháp sư → Giày hộ vệ → Khiên huyền thoại → Quyền trượng Rhea → Huân chương Troy → Sách thánh | 12320 |
| 2 | Dồn sát thương | Trượng bùng nổ → Giày thuật sĩ → Vương miện Hecate → Mặt nạ Berith → Trượng hỗn mang → Sách thánh | 12260 |
| 3 | Chống chịu / Dồn sát thương | Ngọc đại pháp sư → Giày hộ vệ → Mặt nạ Berith → Vương miện Hecate → Gươm tận thế → Sách thánh | 12350 |

<a id="tuong-109"></a>

### Veera · 109

Pháp sư. Bảng ngọc native-symbol-109, mẫu cấp III.

Veera bắt mục tiêu bằng khống chế đơn rồi dồn kỹ năng. Di chuyển cùng người có tầm nhìn, giữ khoảng cách trong lúc chờ hồi chiêu và ưu tiên bắt tướng chủ lực đi lẻ.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Giày phù thủy → Trượng bùng nổ → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12290 |
| 2 | Hỗ trợ / Dồn sát thương | Giày Hermes → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang → Khiên Asterion → Giáp hộ mệnh | 10820 |
| 3 | Tích lũy trang bị / Sát thương | Ngọc đại pháp sư → Giày thuật sĩ → Trượng bùng nổ → Mặt nạ Berith → Vương miện Hecate → Sách thánh | 12220 |

<a id="tuong-110"></a>

### Kahlii · 110

Pháp sư. Bảng ngọc native-symbol-110, mẫu cấp III.

Kahlii gây sức ép bằng vùng sát thương và các đợt tấn công từ xa. Dọn lính trước khi hỗ trợ đường khác, dùng tuyến trước của đội để có khoảng trống tung chiêu dài.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Ngọc đại pháp sư → Giày thuật sĩ → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12270 |
| 2 | Tích lũy trang bị / Sát thương duy trì | Ngọc đại pháp sư → Giày hộ vệ → Trượng băng → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 11830 |
| 3 | Sát thương duy trì | Gươm Loki → Giày hộ vệ → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 11700 |

<a id="tuong-111"></a>

### Violet · 111

Xạ thủ. Bảng ngọc native-symbol-111, mẫu cấp III.

Violet cần khoảng trống để lộn bắn rồi lùi về vị trí an toàn. Tập trung hoàn thành các món tăng sát thương đòn đánh, dành kỹ năng cơ động để né những lần áp sát nguy hiểm.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Thánh kiếm → Giày thuật sĩ → Song đao bão táp → Phức hợp kiếm → Kiếm Muramasa → Giáp hộ mệnh | 11180 |
| 2 | Sát thương duy trì | Kiếm Fafnir → Giày du mục → Thánh kiếm → Phức hợp kiếm → Gươm sấm sét → Kiếm Muramasa | 10850 |
| 3 | Sát thương duy trì / Kết liễu | Kiếm truy hồn → Giày hộ vệ → Thánh kiếm → Song đao bão táp → Phức hợp kiếm → Giáp hộ mệnh | 10640 |

<a id="tuong-112"></a>

### Yorn · 112

Xạ thủ. Bảng ngọc native-symbol-112, mẫu cấp III.

Yorn tích lũy trang bị để duy trì hỏa lực từ phía sau. Đi cạnh tướng bảo vệ, đánh mục tiêu trong tầm và giữ khoảng cách với những vị trí đối thủ có thể lao vào.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Kiếm Fafnir → Giày hộ vệ → Phức hợp kiếm → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10850 |
| 2 | Chống chịu / Sát thương duy trì | Kiếm Fafnir → Giày kiên cường → Quỷ kiếm → Phức hợp kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10840 |
| 3 | Dồn sát thương | Kiếm Fafnir → Giày hộ vệ → Song đao bão táp → Phức hợp kiếm → Kiếm Muramasa → Gươm sấm sét | 10940 |

<a id="tuong-113"></a>

### Chaugnar · 113

Trợ thủ / Đỡ đòn. Bảng ngọc native-symbol-113, mẫu cấp III.

Chaugnar hỗ trợ đội khi giao tranh có nhiều hiệu ứng khống chế. Giữ vị trí đủ gần chủ lực để bảo vệ, tận dụng bộ chống chịu khi cần tiến lên mở tầm nhìn.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu | Trượng băng → Giày hộ vệ → Giáp thống khổ → Khiên huyền thoại → Giáp Gaia → Sách thánh | 11550 |
| 2 | Hỗ trợ | Trượng băng → Giày hộ vệ → Khiên Asterion → Khiên huyền thoại → Huân chương Troy → Sách truy hồn | 10530 |
| 3 | Sát thương duy trì | Trượng băng → Giày hộ vệ → Mặt nạ Berith → Trượng bùng nổ → Vương miện Hecate → Sách thánh | 11930 |

<a id="tuong-114"></a>

### Omega · 114

Đỡ đòn. Bảng ngọc native-symbol-114, mẫu cấp III.

Omega tạo áp lực lên công trình và làm rối tuyến trước. Theo dõi vị trí đồng đội trước khi lao vào, dùng bộ chống chịu để có thời gian ép góc trong giao tranh kéo dài.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu | Thương Longinus → Giày hộ vệ → Áo choàng thần Ra → Giáp Gaia → Khiên thất truyền → Giáp hộ mệnh | 11010 |
| 2 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày hộ vệ → Huân chương Troy → Khiên thất truyền → Giáp thống khổ → Khiên huyền thoại | 11090 |
| 3 | Chống chịu / Sát thương | Thương Longinus → Giày hộ vệ → Áo choàng thần Ra → Áo choàng băng giá → Nanh Hercules → Rìu Hyoga | 10650 |

<a id="tuong-115"></a>

### Jinna · 115

Pháp sư. Bảng ngọc native-symbol-115, mẫu cấp III.

Jinna cần tiếp cận nhiều mục tiêu để khai thác sát thương quanh bản thân. Chờ các kỹ năng khống chế nguy hiểm của đối thủ được dùng, rồi vào giao tranh cùng tuyến đầu.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Quyền trượng Rhea → Giày hộ vệ → Mặt nạ Berith → Trượng băng → Trượng hỗn mang → Sách thánh | 11900 |
| 2 | Tích lũy trang bị / Sát thương duy trì | Ngọc đại pháp sư → Giày kiên cường → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12200 |
| 3 | Dồn sát thương | Quyền trượng Rhea → Giày hộ vệ → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12420 |

<a id="tuong-116"></a>

### Butterfly · 116

Sát thủ. Bảng ngọc native-symbol-116, mẫu cấp III.

Butterfly tận dụng các mục tiêu đã mất máu để nối nhịp tấn công. Theo sát giao tranh từ góc an toàn, chờ cơ hội kết liễu và tính đường rút trước khi áp sát chủ lực.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Thương xuyên phá → Giày hộ vệ → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh → Nanh Fenrir | 11670 |
| 2 | Đi rừng / Chống chịu | Kiếm truy hồn → Giày hộ vệ → Áo choàng băng giá → Giáp thống khổ → Giáp hộ mệnh → Nanh Fenrir | 11350 |
| 3 | Đi rừng / Kết liễu | Kiếm truy hồn → Giày hộ vệ → Giáp thống khổ → Kiếm Muramasa → Giáp hộ mệnh → Nanh Fenrir | 11310 |

<a id="tuong-117"></a>

### Ormarr · 117

Đấu sĩ / Đỡ đòn. Bảng ngọc native-symbol-117, mẫu cấp III.

Ormarr gây áp lực bằng các lần tiếp cận kèm khống chế. Đi cùng đồng đội trong các pha tranh mục tiêu, chọn bộ cứng cáp khi phải là người đầu tiên bước vào giao tranh.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Thương Longinus → Giày hộ vệ → Giáp Gaia → Nanh Hercules → Khiên thất truyền → Giáp hộ mệnh | 11060 |
| 2 | Dồn sát thương | Thương Longinus → Giày kiên cường → Áo choàng băng giá → Phức hợp kiếm → Khiên thất truyền → Giáp hộ mệnh | 11260 |
| 3 | Khống chế | Thương Longinus → Giày hộ vệ → Giáp thống khổ → Huân chương Troy → Khiên thất truyền → Giáp hộ mệnh | 11260 |

<a id="tuong-118"></a>

### Alice · 118

Trợ thủ. Bảng ngọc native-symbol-118, mẫu cấp III.

Alice bảo vệ và hỗ trợ nhịp di chuyển của cả đội. Giữ vị trí để kỹ năng khống chế chặn đường lao vào, dùng trang bị chống chịu khi phải thường xuyên kiểm tra bụi.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Hỗ trợ | Trượng băng → Giày thuật sĩ → Khiên Asterion → Khiên huyền thoại → Gươm hiền triết → Giáp hộ mệnh | 10660 |
| 2 | Khống chế | Trượng băng → Giày Hermes → Khiên Asterion → Khiên huyền thoại → Mặt nạ Berith → Gươm hiền triết | 10450 |
| 3 | Khống chế / Tăng hiệu quả đồng đội | Trượng băng → Giày kiên cường → Khiên Asterion → Khiên huyền thoại → Sách truy hồn → Gươm hiền triết | 10400 |

<a id="tuong-119"></a>

### Mganga · 119

Pháp sư / Trợ thủ. Bảng ngọc native-symbol-119, mẫu cấp III.

Mganga mạnh hơn khi kéo dài thời gian trao đổi và duy trì dấu ấn trên mục tiêu. Đi cùng đội để vừa gây sát thương vừa hỗ trợ hồi phục, giữ khoảng cách trong lúc chờ kỹ năng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Ngọc đại pháp sư → Giày phù thủy → Trượng băng → Vương miện Hecate → Gươm tận thế → Sách thánh | 12060 |
| 2 | Sát thương duy trì | Ngọc đại pháp sư → Giày phù thủy → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12300 |
| 3 | Hỗ trợ / Khống chế | Trượng băng → Giày Hermes → Mặt nạ Berith → Khiên Asterion → Phù chú trường sinh → Sách thánh | 11840 |

<a id="tuong-120"></a>

### Mina · 120

Đỡ đòn. Bảng ngọc native-symbol-120, mẫu cấp III.

Mina cần áp sát đủ lâu để giữ nhiều đối thủ trong vùng khống chế. Ưu tiên sống sót qua đợt sát thương đầu, mở giao tranh khi chủ lực của đội có thể lập tức đánh theo.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Khống chế | Áo choàng thần Ra → Giày hộ vệ → Giáp thống khổ → Áo choàng băng giá → Huân chương Troy → Phù chú trường sinh | 11510 |
| 2 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày kiên cường → Giáp thống khổ → Khiên huyền thoại → Huân chương Troy → Phù chú trường sinh | 11660 |
| 3 | Dồn sát thương / Khống chế | Thương Longinus → Giày hộ vệ → Áo choàng băng giá → Giáp thống khổ → Nanh Hercules → Giáp hộ mệnh | 10960 |

<a id="tuong-123"></a>

### Maloch · 123

Đấu sĩ / Đỡ đòn. Bảng ngọc native-symbol-123, mẫu cấp III.

Maloch tạo sức ép ở tuyến trước bằng sát thương diện rộng và khả năng mở giao tranh. Canh điểm đáp chiêu cuối để cắt đường lui, giữ vị trí khiến đối thủ khó tiếp cận xạ thủ của đội.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Áo choàng thần Ra → Giày hộ vệ → Giáp cuồng nộ → Giáp Gaia → Khiên thất truyền → Nanh Hercules | 10530 |
| 2 | Chống chịu | Thương Longinus → Giày kiên cường → Khiên thất truyền → Huân chương Troy → Giáp thống khổ → Phù chú trường sinh | 11690 |
| 3 | Sát thương duy trì | Thương Longinus → Giày hộ vệ → Nanh Fenrir → Gươm sấm sét → Áo choàng băng giá → Giáp hộ mệnh | 11990 |

<a id="tuong-124"></a>

### Ignis · 124

Pháp sư. Bảng ngọc native-symbol-124, mẫu cấp III.

Ignis gây áp lực bằng các đợt kỹ năng liên tục và hiệu ứng khống chế. Duy trì tầm đánh an toàn, dọn lính rồi đi cùng người mở giao tranh để tận dụng mục tiêu đã bị giữ chân.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Quyền trượng Rhea → Giày thuật sĩ → Trượng bùng nổ → Mặt nạ Berith → Trượng băng → Sách thánh | 11910 |
| 2 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12290 |
| 3 | Khống chế / Sát thương duy trì | Ngọc đại pháp sư → Giày thuật sĩ → Trượng băng → Mặt nạ Berith → Trượng hỗn mang → Sách thánh | 11750 |

<a id="tuong-126"></a>

### Arduin · 126

Đấu sĩ / Đỡ đòn. Bảng ngọc native-symbol-126, mẫu cấp III.

Arduin bám tuyến trước bằng khống chế và khả năng chịu đòn. Dùng kỹ năng tiếp cận khi đồng đội sẵn sàng, chọn thêm kháng phép hoặc giáp theo đội hình đối thủ đang gây sát thương lớn.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Khống chế | Thương Longinus → Giày kiên cường → Giáp Gaia → Khiên huyền thoại → Giáp cuồng nộ → Giáp hộ mệnh | 10950 |
| 2 | Đi rừng / Khống chế | Rìu Leviathan → Giày hộ vệ → Khiên huyền thoại → Huân chương Troy → Khiên thất truyền → Giáp hộ mệnh | 10940 |
| 3 | Chống chịu / Khống chế | Thương Longinus → Giày hộ vệ → Áo choàng băng giá → Khiên huyền thoại → Huân chương Troy → Giáp hộ mệnh | 11420 |

<a id="tuong-127"></a>

### Azzen'Ka · 127

Pháp sư. Bảng ngọc native-symbol-127, mẫu cấp III.

Azzen’Ka kiểm soát khu vực bằng chuỗi kỹ năng diện rộng. Đặt vùng khống chế ở lối hẹp và cửa mục tiêu, giữ khoảng cách để có thời gian chờ các hiệu ứng nối tiếp.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Vương miện Hecate → Trượng hỗn mang → Sách thánh → Giáp hộ mệnh | 12370 |
| 2 | Khống chế / Sát thương duy trì | Ngọc đại pháp sư → Giày hộ vệ → Trượng băng → Mặt nạ Berith → Vương miện Hecate → Sách thánh | 11940 |
| 3 | Dồn sát thương | Ngọc đại pháp sư → Giày phù thủy → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12140 |

<a id="tuong-128"></a>

### Lu Bu · 128

Đấu sĩ. Bảng ngọc native-symbol-128, mẫu cấp III.

Lu Bu trao đổi dài khi có thể liên tục áp sát và hồi phục. Đọc lượng khống chế của đối thủ trước khi truy đuổi, dùng bộ đấu sĩ để vừa gây áp lực đường vừa tham gia giao tranh.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương / Kết liễu | Thương Longinus → Giày hộ vệ → Áo choàng thần Ra → Giáp Gaia → Khiên thất truyền → Giáp hộ mệnh | 11010 |
| 2 | Chống chịu / Sát thương duy trì | Áo choàng thần Ra → Giày hộ vệ → Giáp cuồng nộ → Giáp Gaia → Giáp thống khổ → Khiên thất truyền | 10470 |
| 3 | Dồn sát thương / Kết liễu | Kiếm truy hồn → Giày hộ vệ → Thương Longinus → Áo choàng băng giá → Giáp Gaia → Khiên thất truyền | 10340 |

<a id="tuong-129"></a>

### Zanis · 129

Đấu sĩ. Bảng ngọc native-symbol-129, mẫu cấp III.

Zanis cần thời gian tích lũy sức mạnh và tận dụng các mục tiêu đi lẻ. Chọn bộ đi rừng cùng Trừng trị nếu đảm nhiệm rừng, giữ nhịp dọn bãi trước khi tham gia các pha bắt người.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Gươm sấm sét → Giày hộ vệ → Kiếm Fafnir → Khiên thất truyền → Phức hợp kiếm → Giáp hộ mệnh | 11250 |
| 2 | Chống chịu | Kiếm Fafnir → Giày kiên cường → Khiên thất truyền → Giáp Gaia → Nanh Hercules → Giáp cuồng nộ | 10610 |
| 3 | Dồn sát thương / Kết liễu | Kiếm truy hồn → Giày kiên cường → Thương Longinus → Khiên thất truyền → Giáp Gaia → Vuốt hung tàn | 10380 |

<a id="tuong-130"></a>

### Airi · 130

Đấu sĩ / Sát thủ. Bảng ngọc native-symbol-130, mẫu cấp III.

Airi khai thác độ cơ động để tiếp cận mục tiêu và tìm góc rút ra. Ưu tiên đánh từ sườn, giữ một phương án di chuyển khi đội hình đối thủ còn đủ kỹ năng khống chế.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Đi rừng / Kết liễu | Thương Longinus → Giày hộ vệ → Kiếm Muramasa → Giáp Gaia → Khiên huyền thoại → Giáp hộ mệnh | 11120 |
| 2 | Chống chịu / Sát thương duy trì | Rìu Leviathan → Giày hộ vệ → Thương Longinus → Khiên thất truyền → Giáp Gaia → Giáp hộ mệnh | 10560 |
| 3 | Dồn sát thương | Thương xuyên phá → Giày hộ vệ → Nanh Fenrir → Liềm đoạt mệnh → Giáp thống khổ → Giáp hộ mệnh | 11890 |

<a id="tuong-131"></a>

### Murad · 131

Sát thủ / Đấu sĩ. Bảng ngọc native-symbol-131, mẫu cấp III.

Murad cần chuẩn bị nhịp đánh và điểm quay về trước khi sử dụng chuỗi kỹ năng. Tận dụng lính hoặc quái để chuẩn bị, quan sát vị trí đối thủ có thể chờ ở điểm trở lại.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Áp sát chủ lực | Quỷ kiếm → Giày kiên cường → Liềm đoạt mệnh → Thương xuyên phá → Kiếm Muramasa → Giáp hộ mệnh | 10710 |
| 2 | Dồn sát thương / Kết liễu | Kiếm truy hồn → Giày hộ vệ → Nanh Fenrir → Kiếm Muramasa → Thương xuyên phá → Liềm đoạt mệnh | 11190 |
| 3 | Chống chịu / Sát thương theo thời gian | Giày kiên cường → Kiếm truy hồn → Áo choàng băng giá → Nanh Hercules → Thương Longinus → Giáp hộ mệnh | 10510 |

<a id="tuong-133"></a>

### Valhein · 133

Xạ thủ. Bảng ngọc native-symbol-133, mẫu cấp III.

Valhein gây sức ép bằng đòn đánh và khống chế ở tầm trung. Tận dụng khoảng trống do tuyến đầu tạo ra, cân bằng sát thương với khả năng sống sót khi bị áp sát nhiều lần.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Thánh kiếm → Giày kiên cường → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 11030 |
| 2 | Chống chịu | Kiếm Fafnir → Giày hộ vệ → Áo choàng băng giá → Khiên thất truyền → Huân chương Troy → Kiếm Muramasa | 11060 |
| 3 | Dồn sát thương | Ngọc đại pháp sư → Giày phù thủy → Gươm tận thế → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12330 |

<a id="tuong-134"></a>

### Skud · 134

Đấu sĩ / Đỡ đòn. Bảng ngọc native-symbol-134, mẫu cấp III.

Skud dồn sức ép vào những lần lao vào rồi đẩy mục tiêu khỏi vị trí tốt. Chọn góc giúp đồng đội đánh theo, giữ đủ chống chịu để hoàn thành chuỗi tiếp cận trong giao tranh.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Khống chế | Thương Longinus → Giày kiên cường → Giáp Gaia → Khiên huyền thoại → Giáp cuồng nộ → Giáp hộ mệnh | 10950 |
| 2 | Chống chịu / Khống chế | Rìu Leviathan → Giày hộ vệ → Khiên huyền thoại → Huân chương Troy → Khiên thất truyền → Giáp hộ mệnh | 10940 |
| 3 | Chống chịu / Khống chế | Thương Longinus → Giày hộ vệ → Áo choàng băng giá → Khiên huyền thoại → Huân chương Troy → Giáp hộ mệnh | 11420 |

<a id="tuong-135"></a>

### Thane · 135

Đỡ đòn / Đấu sĩ. Bảng ngọc native-symbol-135, mẫu cấp III.

Thane bảo vệ chủ lực bằng khả năng đẩy lùi và khống chế ở tuyến trước. Theo dõi hướng lao vào của sát thủ, giữ kỹ năng để tách đối thủ khỏi người gây sát thương của đội.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Khống chế / Tăng hiệu quả đồng đội | Áo choàng thần Ra → Giày hộ vệ → Giáp Gaia → Huyết giáp → Khiên thất truyền → Giáp hộ mệnh | 11040 |
| 2 | Khống chế / Tăng hiệu quả đồng đội | Thương xuyên phá → Giày kiên cường → Áo choàng băng giá → Nanh Hercules → Khiên thất truyền → Nanh Fenrir | 11820 |
| 3 | Khống chế / Tăng hiệu quả đồng đội | Khiên Asterion → Giày Hermes → Áo choàng băng giá → Khiên thất truyền → Giáp thống khổ → Khiên huyền thoại | 10470 |

<a id="tuong-136"></a>

### Ilumia · 136

Pháp sư. Bảng ngọc native-symbol-136, mẫu cấp III.

Ilumia giữ vị trí tuyến sau để hỗ trợ bằng sát thương phép và khống chế. Quan sát giao tranh ở các đường khác, phối hợp thời điểm tung kỹ năng với người đang mở pha bắt mục tiêu.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Quyền trượng Rhea → Giày thuật sĩ → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12320 |
| 2 | Tích lũy trang bị | Ngọc đại pháp sư → Giày phù thủy → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12300 |
| 3 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12290 |

<a id="tuong-139"></a>

### Kil'Groth · 139

Đấu sĩ. Bảng ngọc native-symbol-139, mẫu cấp III.

Kil’Groth cần thời gian đánh liên tục để tận dụng khả năng đấu tay đôi. Dùng áp lực đường để kéo đối thủ về phòng thủ, tham gia giao tranh khi có đường tiếp cận chủ lực rõ ràng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Kiếm Fafnir → Giày hộ vệ → Giáp Gaia → Giáp thống khổ → Kiếm Muramasa → Khiên thất truyền | 10720 |
| 2 | Dồn sát thương / Kết liễu | Kiếm Fafnir → Giày hộ vệ → Kiếm Muramasa → Thánh kiếm → Song đao bão táp → Nanh Hercules | 10770 |
| 3 | Sát thương / Hồi phục | Kiếm Fafnir → Giày hộ vệ → Quỷ kiếm → Giáp Gaia → Khiên thất truyền → Kiếm Muramasa | 10520 |

<a id="tuong-140"></a>

### Superman · 140

Đấu sĩ / Đỡ đòn. Bảng ngọc native-symbol-140, mẫu cấp III.

Superman cần giữ nhịp di chuyển để tìm góc lao vào hiệu quả. Đi từ sườn, ưu tiên đẩy đối thủ về hướng đồng đội có thể gây sát thương và theo dõi các hiệu ứng làm chậm.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Giày kiên cường → Giáp cuồng nộ → Kiếm Muramasa → Giáp thống khổ → Giáp Gaia → Phù chú trường sinh | 11070 |
| 2 | Mở giao tranh / Khống chế | Giày Hermes → Giáp cuồng nộ → Kiếm Muramasa → Giáp thống khổ → Giáp Gaia → Phù chú trường sinh | 11010 |
| 3 | Dồn sát thương | Giày kiên cường → Thương xuyên phá → Giáp cuồng nộ → Kiếm Muramasa → Nanh Fenrir → Phù chú trường sinh | 12180 |

<a id="tuong-141"></a>

### Lauriel · 141

Pháp sư / Sát thủ. Bảng ngọc native-symbol-141, mẫu cấp III.

Lauriel khai thác khoảng trống trong giao tranh dài bằng việc tung kỹ năng liên tục. Canh hồi chiêu và năng lượng trước khi tiến sâu, chọn bộ có khả năng sống sót khi đối thủ dồn sát thương mạnh.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Quyền trượng Rhea → Giày kiên cường → Mặt nạ Berith → Trượng bùng nổ → Khiên thất truyền → Sách thánh | 12160 |
| 2 | Dồn sát thương | Quyền trượng Rhea → Giày kiên cường → Trượng bùng nổ → Vương miện Hecate → Mặt nạ Berith → Sách thánh | 12360 |
| 3 | Sát thương duy trì / Khống chế | Quyền trượng Rhea → Giày kiên cường → Trượng băng → Mặt nạ Berith → Khiên thất truyền → Sách thánh | 11940 |

<a id="tuong-142"></a>

### Natalya · 142

Pháp sư. Bảng ngọc native-symbol-142, mẫu cấp III.

Natalya dồn sát thương khi mục tiêu đã bị giữ chân hoặc đứng trong lối hẹp. Canh kỹ năng khống chế trước, giữ vị trí để hoàn tất các đợt tung chiêu từ tuyến sau.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Vương miện Hecate → Mặt nạ Berith → Trượng hỗn mang → Sách thánh | 12290 |
| 2 | Sát thương theo thời gian | Ngọc đại pháp sư → Giày thuật sĩ → Vương miện Hecate → Trượng bùng nổ → Trượng hỗn mang → Sách thánh | 12110 |
| 3 | Sát thương duy trì / Chống chịu | Ngọc đại pháp sư → Giày kiên cường → Mặt nạ Berith → Trượng băng → Vương miện Hecate → Giáp hộ mệnh | 11180 |

<a id="tuong-144"></a>

### Taara · 144

Đỡ đòn / Đấu sĩ. Bảng ngọc native-symbol-144, mẫu cấp III.

Taara trao đổi dài và tạo áp lực bằng khả năng hồi phục. Kiểm tra các nguồn giảm hồi máu của đối thủ, chọn thời điểm rút ra rồi quay lại giao tranh khi kỹ năng đã sẵn sàng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Đẩy công trình | Áo choàng thần Ra → Giày kiên cường → Giáp thống khổ → Giáp Gaia → Nanh Hercules → Phù chú trường sinh | 11220 |
| 2 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày kiên cường → Áo choàng băng giá → Giáp Gaia → Nanh Hercules → Phù chú trường sinh | 11300 |
| 3 | Sát thương / Hồi phục | Áo choàng thần Ra → Giày kiên cường → Giáp thống khổ → Giáp Gaia → Kiếm Muramasa → Phù chú trường sinh | 11200 |

<a id="tuong-146"></a>

### Zill · 146

Pháp sư / Sát thủ. Bảng ngọc native-symbol-146, mẫu cấp III.

Zill tìm mục tiêu mỏng máu để dồn sát thương phép rồi rút về. Bộ đi rừng cần Trừng trị, khi giao tranh nên chờ đối thủ tách đội hình để giảm áp lực lúc tiếp cận.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Quyền trượng Rhea → Giày phù thủy → Vương miện Hecate → Gươm tận thế → Trượng hỗn mang → Sách thánh | 12540 |
| 2 | Đi rừng | Gươm Loki → Giày kiên cường → Vương miện Hecate → Gươm tận thế → Trượng hỗn mang → Giáp hộ mệnh | 10970 |
| 3 | Sát thương duy trì | Ngọc đại pháp sư → Giày kiên cường → Khiên thất truyền → Gươm tận thế → Vương miện Hecate → Giáp hộ mệnh | 11530 |

<a id="tuong-148"></a>

### Preyta · 148

Pháp sư. Bảng ngọc native-symbol-148, mẫu cấp III.

Preyta cần khoảng trống để chuẩn bị kỹ năng và tạo sức ép trên diện rộng. Dùng lính cùng tuyến đầu làm khoảng đệm, tích lũy trang bị trước những pha giao tranh lớn.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương theo thời gian | Ngọc đại pháp sư → Giày thuật sĩ → Thập tự kiếm → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12080 |
| 2 | Sát thương duy trì / Khống chế | Ngọc đại pháp sư → Giày thuật sĩ → Trượng băng → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 11890 |
| 3 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Vương miện Hecate → Thập tự kiếm → Trượng hỗn mang → Sách thánh | 12100 |

<a id="tuong-149"></a>

### Xeniel · 149

Đỡ đòn / Trợ thủ. Bảng ngọc native-symbol-149, mẫu cấp III.

Xeniel có thể giữ một đường rồi hỗ trợ đồng đội từ xa. Theo dõi thanh máu và vị trí người nhận hỗ trợ, chọn điểm tham gia giúp đội có thêm người chịu đòn ở tuyến trước.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Khống chế | Áo choàng băng giá → Giày hộ vệ → Khiên thất truyền → Giáp Gaia → Giáp thống khổ → Sách thánh | 11710 |
| 2 | Chống chịu / Sát thương duy trì | Khiên thất truyền → Giày phù thủy → Vương miện Hecate → Giáp thống khổ → Huân chương Troy → Sách thánh | 12340 |
| 3 | Chống chịu / Tăng hiệu quả đồng đội | Áo choàng băng giá → Giày hộ vệ → Khiên Asterion → Giáp Gaia → Khiên thất truyền → Sách thánh | 11370 |

<a id="tuong-150"></a>

### Nakroth · 150

Sát thủ / Đấu sĩ. Bảng ngọc native-symbol-150, mẫu cấp III.

Nakroth tạo lợi thế bằng nhịp dọn rừng và di chuyển qua nhiều khu vực. Tấn công từ góc ít tầm nhìn, dành đường rút sau khi bắt chủ lực và chọn Trừng trị với bộ đi rừng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Kiếm Fafnir → Giày kiên cường → Thánh kiếm → Song đao bão táp → Kiếm Muramasa → Giáp hộ mệnh | 11000 |
| 2 | Đi rừng / Đẩy công trình | Kiếm truy hồn → Giày kiên cường → Thương xuyên phá → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10210 |
| 3 | Đi rừng / Chống chịu | Kiếm truy hồn → Giày kiên cường → Quỷ kiếm → Khiên thất truyền → Huân chương Troy → Giáp hộ mệnh | 10490 |

<a id="tuong-152"></a>

### Diao Chan · 152

Pháp sư. Bảng ngọc native-symbol-152, mẫu cấp III.

Điêu Thuyền cần các mục tiêu bị giữ trong vùng khống chế để phát huy sát thương. Đứng sau tuyến trước, tận dụng lối hẹp và chờ đồng đội khống chế trước để nối kỹ năng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương theo thời gian | Quyền trượng Rhea → Giày thuật sĩ → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang → Sách thánh | 12320 |
| 2 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Vương miện Hecate → Mặt nạ Berith → Trượng hỗn mang → Sách thánh | 12290 |
| 3 | Sát thương theo thời gian / Chống chịu | Ngọc đại pháp sư → Giày hộ vệ → Trượng bùng nổ → Vương miện Hecate → Khiên thất truyền → Sách thánh | 12100 |

<a id="tuong-153"></a>

### Batman · 153

Sát thủ / Đấu sĩ. Bảng ngọc native-symbol-153, mẫu cấp III.

Batman tận dụng góc khuất để tiếp cận và dồn sát thương. Chuẩn bị đường thoát khi bị phát hiện, ưu tiên tướng đi lẻ và dùng Trừng trị nếu chọn bộ trang bị đi rừng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì / Chống chịu | Thương Longinus → Giày hộ vệ → Kiếm Muramasa → Huân chương Troy → Nanh Fenrir → Giáp hộ mệnh | 12150 |
| 2 | Dồn sát thương / Mở giao tranh | Thương xuyên phá → Giày Hermes → Áo choàng băng giá → Nanh Fenrir → Kiếm Muramasa → Liềm đoạt mệnh | 11640 |
| 3 | Đi rừng / Sát thương duy trì | Rìu Gnoll → Giày kiên cường → Thương xuyên phá → Áo choàng băng giá → Khiên thất truyền → Giáp hộ mệnh | 9860 |

<a id="tuong-156"></a>

### Aleister · 156

Pháp sư. Bảng ngọc native-symbol-156, mẫu cấp III.

Aleister giữ mục tiêu quan trọng để đồng đội kết liễu. Đợi đối thủ sử dụng kỹ năng mở giao tranh rồi chọn mục tiêu nguy hiểm nhất đang tiến vào tầm khống chế.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Khống chế / Sát thương theo thời gian | Ngọc đại pháp sư → Giày thuật sĩ → Vương miện Hecate → Trượng băng → Trượng hỗn mang → Sách thánh | 11890 |
| 2 | Dồn sát thương | Ngọc đại pháp sư → Giày phù thủy → Vương miện Hecate → Trượng bùng nổ → Trượng hỗn mang → Sách thánh | 12140 |
| 3 | Sát thương duy trì / Chống chịu | Ngọc đại pháp sư → Giày kiên cường → Mặt nạ Berith → Trượng băng → Vương miện Hecate → Giáp hộ mệnh | 11180 |

<a id="tuong-157"></a>

### Raz · 157

Pháp sư / Sát thủ. Bảng ngọc native-symbol-157, mẫu cấp III.

Raz cấu rỉa để giảm máu trước khi thực hiện chuỗi tiếp cận. Giữ khoảng trống quanh vị trí đứng, chọn góc đẩy mục tiêu về phía đội mình khi có cơ hội dồn sát thương.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương theo thời gian / Khống chế | Ngọc đại pháp sư → Giày phù thủy → Vương miện Hecate → Trượng bùng nổ → Sách thánh → Giáp hộ mệnh | 12330 |
| 2 | Dồn sát thương | Trượng bùng nổ → Giày phù thủy → Vương miện Hecate → Trượng hỗn mang → Sách thánh → Giáp hộ mệnh | 12370 |
| 3 | Chống chịu / Sát thương duy trì | Ngọc đại pháp sư → Giày hộ vệ → Mặt nạ Berith → Trượng bùng nổ → Vương miện Hecate → Sách thánh | 12160 |

<a id="tuong-162"></a>

### Kriknak · 162

Sát thủ / Đấu sĩ. Bảng ngọc native-symbol-162, mẫu cấp III.

Kriknak tìm cơ hội kết liễu từ nhịp di chuyển trong rừng. Dọn bãi đúng nhịp, dùng Trừng trị với trang bị đi rừng và chọn lúc đối thủ đã dùng khống chế để lao vào.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì / Chống chịu | Quỷ kiếm → Giày hộ vệ → Gươm sấm sét → Kiếm Muramasa → Nanh Fenrir → Khiên huyền thoại | 11570 |
| 2 | Đi rừng / Dồn sát thương | Kiếm truy hồn → Giày kiên cường → Thương xuyên phá → Kiếm Muramasa → Nanh Fenrir → Giáp hộ mệnh | 11420 |
| 3 | Đi rừng / Sát thương duy trì | Rìu Leviathan → Giày hộ vệ → Thương xuyên phá → Áo choàng băng giá → Kiếm Muramasa → Giáp hộ mệnh | 10500 |

<a id="tuong-163"></a>

### Ryoma · 163

Đấu sĩ / Sát thủ. Bảng ngọc native-symbol-163, mẫu cấp III.

Ryoma trao đổi bằng tầm kỹ năng rồi áp sát khi mục tiêu suy yếu. Giữ khoảng cách vừa đủ để tận dụng khống chế, dùng lợi thế đường để di chuyển hỗ trợ các mục tiêu gần.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Thương xuyên phá → Giày kiên cường → Áo choàng băng giá → Huân chương Troy → Kiếm Muramasa → Giáp hộ mệnh | 11210 |
| 2 | Đi rừng / Chống chịu | Giày hộ vệ → Rìu Leviathan → Áo choàng băng giá → Huân chương Troy → Giáp thống khổ → Giáp hộ mệnh | 10620 |
| 3 | Đi rừng / Dồn sát thương | Rìu Leviathan → Giày hộ vệ → Thương Longinus → Nanh Fenrir → Kiếm Muramasa → Giáp hộ mệnh | 11430 |

<a id="tuong-166"></a>

### Arthur · 166

Đấu sĩ / Đỡ đòn. Bảng ngọc native-symbol-166, mẫu cấp III.

Arthur có thể gây áp lực đường rồi tham gia tuyến trước trong giao tranh. Giữ kỹ năng khống chế cho mục tiêu cần chặn lại, chọn lượng chống chịu theo người phải đối đầu trực tiếp.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Áo choàng thần Ra → Giày hộ vệ → Giáp Gaia → Áo choàng băng giá → Giáp cuồng nộ → Giáp hộ mệnh | 10690 |
| 2 | Chống chịu | Áo choàng thần Ra → Giày hộ vệ → Áo choàng băng giá → Khiên huyền thoại → Khiên thất truyền → Giáp hộ mệnh | 11190 |
| 3 | Chống chịu / Sát thương duy trì | Thương Longinus → Giày kiên cường → Áo choàng băng giá → Huân chương Troy → Khiên thất truyền → Giáp hộ mệnh | 11330 |

<a id="tuong-167"></a>

### Wukong · 167

Sát thủ / Đấu sĩ. Bảng ngọc native-symbol-167, mẫu cấp III.

Ngộ Không phụ thuộc vào những đòn đánh tăng cường để dồn sát thương. Chờ chủ lực đối thủ lộ vị trí, đánh từ sườn và sử dụng đường rút khi cơ hội kết liễu đã qua.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương / Mở giao tranh | Thánh kiếm → Giày hộ vệ → Song đao bão táp → Kiếm Muramasa → Phức hợp kiếm → Giáp hộ mệnh | 11120 |
| 2 | Đi rừng / Kết liễu | Kiếm truy hồn → Giày kiên cường → Thánh kiếm → Song đao bão táp → Kiếm Muramasa → Giáp hộ mệnh | 10460 |
| 3 | Sát thương duy trì | Thương Longinus → Giày hộ vệ → Thánh kiếm → Song đao bão táp → Phức hợp kiếm → Quỷ kiếm | 10700 |

<a id="tuong-168"></a>

### Lumburr · 168

Trợ thủ / Đỡ đòn. Bảng ngọc native-symbol-168, mẫu cấp III.

Lumburr hỗ trợ đội bằng khống chế và khả năng che chắn tuyến sau. Canh đường lao vào của đối thủ, dùng các kỹ năng diện rộng để chia cắt đội hình trong lối hẹp.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu | Áo choàng thần Ra → Giày hộ vệ → Giáp Gaia → Khiên huyền thoại → Khiên Asterion → Phù chú trường sinh | 11070 |
| 2 | Tăng hiệu quả đồng đội | Khiên Asterion → Giày Hermes → Áo choàng băng giá → Khiên huyền thoại → Huân chương Troy → Phù chú trường sinh | 11330 |
| 3 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày Hermes → Huân chương Troy → Khiên huyền thoại → Áo choàng băng giá → Phù chú trường sinh | 11680 |

<a id="tuong-169"></a>

### Slimz · 169

Xạ thủ. Bảng ngọc native-symbol-169, mẫu cấp III.

Slimz cần tích lũy sát thương đòn đánh và tận dụng các pha khống chế từ xa. Đi cạnh người bảo vệ khi giao tranh, giữ kỹ năng cơ động để né các lần áp sát.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Thánh kiếm → Giày du mục → Song đao bão táp → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10670 |
| 2 | Sát thương duy trì / Dồn sát thương | Kiếm Fafnir → Giày du mục → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 11040 |
| 3 | Đi rừng / Kết liễu | Kiếm truy hồn → Giày Hermes → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 10470 |

<a id="tuong-170"></a>

### Moren · 170

Xạ thủ. Bảng ngọc native-symbol-170, mẫu cấp III.

Moren phát huy khi có thể duy trì đòn đánh và giữ vị trí trong giao tranh. Dọn lính để hoàn thành trang bị, chọn mục tiêu trong tầm và đi cùng tướng có khả năng bảo vệ.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Thánh kiếm → Giày hộ vệ → Song đao bão táp → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10710 |
| 2 | Chống chịu / Sát thương duy trì | Thương Longinus → Giày hộ vệ → Áo choàng băng giá → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10740 |
| 3 | Đi rừng | Kiếm truy hồn → Giày kiên cường → Song đao bão táp → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10200 |

<a id="tuong-171"></a>

### Cresht · 171

Đỡ đòn / Trợ thủ. Bảng ngọc native-symbol-171, mẫu cấp III.

Cresht cần chuẩn bị đủ tài nguyên trước các pha giao tranh lớn. Chọn thời điểm biến hình khi đội sẵn sàng đánh theo, dùng thân mình để ép góc và bảo vệ chủ lực.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu | Áo choàng thần Ra → Giày hộ vệ → Giáp Gaia → Nanh Hercules → Giáp thống khổ → Khiên thất truyền | 10650 |
| 2 | Tăng hiệu quả đồng đội | Khiên Asterion → Giày Hermes → Áo choàng băng giá → Khiên huyền thoại → Huân chương Troy → Phù chú trường sinh | 11330 |
| 3 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày Hermes → Huân chương Troy → Khiên huyền thoại → Áo choàng băng giá → Phù chú trường sinh | 11680 |

<a id="tuong-173"></a>

### Fennik · 173

Xạ thủ. Bảng ngọc native-symbol-173, mẫu cấp III.

Fennik gây áp lực lên quái, công trình và những mục tiêu bị đánh dấu. Nếu đi rừng, chọn Trừng trị với trang bị phù hợp và tận dụng khoảng trống để giành mục tiêu lớn.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Thánh kiếm → Giày kiên cường → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 11030 |
| 2 | Sát thương duy trì / Dồn sát thương | Kiếm Fafnir → Giày du mục → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Liềm đoạt mệnh | 10800 |
| 3 | Đi rừng / Kết liễu | Kiếm truy hồn → Giày hộ vệ → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 10540 |

<a id="tuong-174"></a>

### The Joker · 174

Xạ thủ. Bảng ngọc native-symbol-174, mẫu cấp III.

Joker cấu rỉa trước rồi dồn sát thương vào mục tiêu đã yếu máu. Giữ khoảng cách với người mở giao tranh, canh kỹ năng phòng vệ trước khi đối thủ gây sát thương vật lý áp sát.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương | Thương xuyên phá → Giày hộ vệ → Phức hợp kiếm → Thánh kiếm → Kiếm Muramasa → Giáp hộ mệnh | 11130 |
| 2 | Sát thương theo thời gian / Sát thương duy trì | Thương xuyên phá → Giày hộ vệ → Phức hợp kiếm → Kiếm Muramasa → Nanh Fenrir → Giáp hộ mệnh | 12080 |
| 3 | Chống chịu / Sát thương duy trì | Thương Longinus → Giày hộ vệ → Quỷ kiếm → Khiên huyền thoại → Kiếm Muramasa → Giáp hộ mệnh | 10900 |

<a id="tuong-175"></a>

### Grakk · 175

Đỡ đòn / Pháp sư. Bảng ngọc native-symbol-175, mẫu cấp III.

Grakk tạo cơ hội bắt người bằng kéo rồi khống chế ở cự ly gần. Kiểm tra góc nhìn và vị trí đồng đội trước mỗi lần kéo, dùng bộ chống chịu để giữ mục tiêu sau khi tiếp cận.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu | Mặt nạ Berith → Giày hộ vệ → Giáp thống khổ → Khiên Asterion → Giáp Gaia → Giáp hộ mệnh | 10600 |
| 2 | Tăng hiệu quả đồng đội / Khống chế | Khiên Asterion → Giày Hermes → Khiên huyền thoại → Trượng băng → Huân chương Troy → Sách thánh | 11400 |
| 3 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày hộ vệ → Huân chương Troy → Khiên huyền thoại → Áo choàng băng giá → Sách thánh | 12060 |

<a id="tuong-177"></a>

### Lindis · 177

Xạ thủ. Bảng ngọc native-symbol-177, mẫu cấp III.

Lindis tận dụng khu vực bụi để di chuyển và tìm nhịp tấn công. Chuẩn bị tầm nhìn trước khi tranh mục tiêu, chọn bộ đi rừng cùng Trừng trị nếu đảm nhiệm vị trí rừng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì / Dồn sát thương | Kiếm Fafnir → Giày kiên cường → Thánh kiếm → Song đao bão táp → Kiếm Muramasa → Nanh Fenrir | 11710 |
| 2 | Sát thương duy trì / Dồn sát thương | Kiếm Fafnir → Giày du mục → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Liềm đoạt mệnh | 10800 |
| 3 | Đi rừng / Kết liễu | Kiếm truy hồn → Giày hộ vệ → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 10540 |

<a id="tuong-180"></a>

### Max · 180

Đỡ đòn / Đấu sĩ. Bảng ngọc native-symbol-180, mẫu cấp III.

Max gây áp lực lên mục tiêu ở xa và tham gia sau khi chọn đúng thời điểm. Quan sát đội hình địch trước khi lao vào, bảo đảm đồng đội có thể theo nhịp hoặc đổi mục tiêu ở phần bản đồ còn lại.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Áo choàng thần Ra → Giày kiên cường → Khiên thất truyền → Huân chương Troy → Áo choàng băng giá → Nanh Fenrir | 11930 |
| 2 | Dồn sát thương | Thương Longinus → Giày kiên cường → Giáp thống khổ → Kiếm Muramasa → Phức hợp kiếm → Nanh Fenrir | 11770 |
| 3 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày kiên cường → Huân chương Troy → Khiên huyền thoại → Áo choàng băng giá → Khiên thất truyền | 11160 |

<a id="tuong-184"></a>

### Payna · 184

Trợ thủ. Bảng ngọc native-symbol-184, mẫu cấp III.

Payna giữ đội hình gần nhau để khai thác hỗ trợ hồi phục và khống chế. Đi cùng chủ lực trong các pha tranh mục tiêu, dùng chống chịu để đủ thời gian hỗ trợ khi bị đối thủ áp sát.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Khiên Asterion → Giày thuật sĩ → Trượng băng → Khiên huyền thoại → Sách truy hồn → Sách thánh | 11360 |
| 2 | Tăng hiệu quả đồng đội | Khiên Asterion → Giày thuật sĩ → Dây chuyền lục bảo → Trượng băng → Sách truy hồn → Khiên huyền thoại | 10350 |
| 3 | Sát thương duy trì | Ngọc đại pháp sư → Giày hộ vệ → Mặt nạ Berith → Trượng băng → Vương miện Hecate → Sách thánh | 11940 |

<a id="tuong-186"></a>

### TeeMee · 186

Trợ thủ / Đỡ đòn. Bảng ngọc native-symbol-186, mẫu cấp III.

TeeMee cần đứng gần đồng đội quan trọng trong thời điểm giao tranh quyết định. Giữ kỹ năng hỗ trợ cho lúc đội chịu sát thương lớn, dùng khống chế để mở khoảng trống cho người gây sát thương.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Tăng hiệu quả đồng đội | Khiên huyền thoại → Giày Hermes → Khiên Asterion → Giáp Gaia → Gươm hiền triết → Giáp hộ mệnh | 10710 |
| 2 | Tăng hiệu quả đồng đội | Khiên Asterion → Giày thuật sĩ → Dây chuyền lục bảo → Trượng băng → Sách truy hồn → Khiên huyền thoại | 10350 |
| 3 | Sát thương duy trì | Ngọc đại pháp sư → Giày hộ vệ → Mặt nạ Berith → Trượng băng → Vương miện Hecate → Sách thánh | 11940 |

<a id="tuong-187"></a>

### Arum · 187

Đỡ đòn. Bảng ngọc native-symbol-187, mẫu cấp III.

Arum tạo áp lực ở cự ly gần và có thể giữ một mục tiêu quan trọng. Chọn bộ chống chịu khi cần tiến sâu, phối hợp với đồng đội để tận dụng thời gian đối thủ bị khóa lại.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Khống chế / Sát thương duy trì | Giày Hermes → Huân chương Troy → Trượng băng → Mặt nạ Berith → Khiên huyền thoại → Sách thánh | 11960 |
| 2 | Tăng hiệu quả đồng đội / Khống chế | Khiên Asterion → Giày Hermes → Khiên huyền thoại → Trượng băng → Huân chương Troy → Sách thánh | 11400 |
| 3 | Chống chịu / Khống chế | Áo choàng thần Ra → Giày hộ vệ → Huân chương Troy → Khiên huyền thoại → Áo choàng băng giá → Sách thánh | 12060 |

<a id="tuong-190"></a>

### Tulen · 190

Pháp sư. Bảng ngọc native-symbol-190, mẫu cấp III.

Tulen cần sắp xếp các đợt kỹ năng để liên tục gây áp lực. Giữ vị trí cơ động quanh rìa giao tranh, chờ mục tiêu giảm máu trước khi dùng kỹ năng kết liễu.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Quyền trượng Rhea → Giày kiên cường → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Giáp hộ mệnh | 11660 |
| 2 | Dồn sát thương | Quyền trượng Rhea → Giày phù thủy → Mặt nạ Berith → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang | 11520 |
| 3 | Tích lũy trang bị / Sát thương duy trì | Ngọc đại pháp sư → Giày kiên cường → Mặt nạ Berith → Khiên huyền thoại → Vương miện Hecate → Trượng hỗn mang | 11390 |

<a id="tuong-501"></a>

### Tel'Annas · 501

Xạ thủ. Bảng ngọc native-symbol-501, mẫu cấp III.

Tel’Annas tận dụng tầm đánh để duy trì hỏa lực sau tuyến trước. Kiểm tra các hướng sát thủ có thể tiếp cận, hoàn thành trang bị và giữ khoảng cách khi giao tranh chuyển vị trí.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương theo thời gian / Sát thương duy trì | Thánh kiếm → Giày thuật sĩ → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 11100 |
| 2 | Sát thương duy trì | Thánh kiếm → Giày hộ vệ → Vuốt hung tàn → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10730 |
| 3 | Chống chịu / Sát thương duy trì | Thánh kiếm → Giày hộ vệ → Song đao bão táp → Quỷ kiếm → Khiên huyền thoại → Kiếm Muramasa | 10650 |

<a id="tuong-502"></a>

### Astrid · 502

Đấu sĩ. Bảng ngọc native-symbol-502, mẫu cấp III.

Astrid gây sức ép bằng những lần áp sát và trao đổi ở tuyến trước. Theo dõi máu bản thân trước khi tung kỹ năng quyết định, dùng bộ đấu sĩ để chịu được đợt phản công.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương theo thời gian / Khống chế | Thương xuyên phá → Giày hộ vệ → Áo choàng thần Ra → Giáp thống khổ → Huân chương Troy → Giáp hộ mệnh | 11110 |
| 2 | Chống chịu | Áo choàng thần Ra → Giày hộ vệ → Áo choàng băng giá → Khiên huyền thoại → Khiên thất truyền → Giáp hộ mệnh | 11190 |
| 3 | Chống chịu / Sát thương duy trì | Thương Longinus → Giày kiên cường → Áo choàng băng giá → Huân chương Troy → Khiên thất truyền → Giáp hộ mệnh | 11330 |

<a id="tuong-503"></a>

### Zuka · 503

Đấu sĩ / Sát thủ. Bảng ngọc native-symbol-503, mẫu cấp III.

Zuka tìm góc lao vào để dồn kỹ năng rồi chuyển vị trí. Chờ đối thủ dùng bớt khống chế, tận dụng lợi thế đường để bắt người và giữ một nhịp di chuyển cho lúc cần rút.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Dồn sát thương / Sát thương | Thương xuyên phá → Giày kiên cường → Thương Longinus → Phức hợp kiếm → Kiếm Muramasa → Giáp hộ mệnh | 11180 |
| 2 | Đi rừng / Chống chịu | Rìu Leviathan → Giày kiên cường → Phức hợp kiếm → Thương xuyên phá → Nanh Fenrir → Giáp hộ mệnh | 11590 |
| 3 | Dồn sát thương | Thương xuyên phá → Giày hộ vệ → Thương Longinus → Phức hợp kiếm → Nanh Fenrir → Giáp hộ mệnh | 12160 |

<a id="tuong-504"></a>

### Wonder Woman · 504

Đấu sĩ. Bảng ngọc native-symbol-504, mẫu cấp III.

Wonder Woman hỗ trợ tuyến trước bằng tiếp cận và khống chế. Chọn mục tiêu có thể kéo hoặc áp sát an toàn, canh kỹ năng diện rộng khi đồng đội đã sẵn sàng giao tranh.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Áo choàng thần Ra → Giày kiên cường → Áo choàng băng giá → Huân chương Troy → Kiếm Muramasa → Giáp hộ mệnh | 11100 |
| 2 | Chống chịu / Sát thương duy trì | Rìu Leviathan → Giày kiên cường → Áo choàng băng giá → Phức hợp kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10580 |
| 3 | Dồn sát thương | Thương Longinus → Giày hộ vệ → Áo choàng băng giá → Thương xuyên phá → Kiếm Muramasa → Nanh Fenrir | 11770 |

<a id="tuong-506"></a>

### Omen · 506

Đấu sĩ. Bảng ngọc native-symbol-105, mẫu cấp III.

Omen tạo áp lực ở đường đơn bằng khả năng đấu tay đôi và giữ mục tiêu. Duy trì nhịp đánh trước khi trao đổi, tận dụng thời gian đối thủ phải phòng thủ để gây áp lực công trình.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Kiếm Fafnir → Giày hộ vệ → Khiên thất truyền → Huân chương Troy → Kiếm Muramasa → Giáp hộ mệnh | 11280 |
| 2 | Đi rừng | Kiếm truy hồn → Giày hộ vệ → Thương Longinus → Khiên thất truyền → Gươm sấm sét → Nanh Hercules | 10380 |
| 3 | Mở giao tranh / Chống chịu | Kiếm Fafnir → Giày hộ vệ → Áo choàng thần Ra → Huân chương Troy → Khiên thất truyền → Giáp thống khổ | 10950 |

<a id="tuong-507"></a>

### The Flash · 507

Pháp sư / Sát thủ. Bảng ngọc native-symbol-507, mẫu cấp III.

The Flash dùng độ cơ động để đánh vào đội hình rồi quay về vị trí đã chuẩn bị. Kiểm tra điểm trở lại, chờ đối thủ gom gần nhau trước khi thực hiện chuỗi kỹ năng diện rộng.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương duy trì | Quyền trượng Rhea → Giày kiên cường → Mặt nạ Berith → Trượng bùng nổ → Khiên thất truyền → Sách thánh | 12160 |
| 2 | Dồn sát thương | Quyền trượng Rhea → Giày kiên cường → Trượng bùng nổ → Vương miện Hecate → Mặt nạ Berith → Sách thánh | 12360 |
| 3 | Sát thương duy trì / Khống chế | Quyền trượng Rhea → Giày kiên cường → Trượng băng → Mặt nạ Berith → Khiên thất truyền → Sách thánh | 11940 |

<a id="tuong-508"></a>

### Wisp · 508

Xạ thủ. Bảng ngọc native-symbol-508, mẫu cấp III.

Wisp gây sức ép bằng sát thương diện rộng và hỏa lực từ tuyến sau. Giữ kỹ năng cơ động khi đối thủ còn khả năng áp sát, chọn chỗ đứng có đồng đội bảo vệ để bắn liên tục.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Sát thương theo thời gian / Sát thương duy trì | Thánh kiếm → Giày du mục → Song đao bão táp → Vuốt hung tàn → Kiếm Muramasa → Giáp hộ mệnh | 11000 |
| 2 | Sát thương duy trì | Thánh kiếm → Giày hộ vệ → Vuốt hung tàn → Quỷ kiếm → Kiếm Muramasa → Giáp hộ mệnh | 10730 |
| 3 | Chống chịu / Sát thương duy trì | Thánh kiếm → Giày hộ vệ → Song đao bão táp → Quỷ kiếm → Khiên huyền thoại → Kiếm Muramasa | 10650 |

<a id="tuong-510"></a>

### Liliana · 510

Pháp sư / Sát thủ. Bảng ngọc native-symbol-510, mẫu cấp III.

Liliana kết hợp cấu rỉa với tiếp cận bằng hai dạng chiến đấu. Dùng kỹ năng tầm xa làm yếu đội hình trước, tiến vào khi có khoảng trống và đường rút an toàn.

| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |
| --- | --- | --- | --- |
| 1 | Chống chịu / Sát thương duy trì | Quyền trượng Rhea → Giày kiên cường → Mặt nạ Berith → Vương miện Hecate → Trượng hỗn mang → Giáp hộ mệnh | 11660 |
| 2 | Dồn sát thương | Quyền trượng Rhea → Giày phù thủy → Mặt nạ Berith → Trượng bùng nổ → Vương miện Hecate → Trượng hỗn mang | 11520 |
| 3 | Tích lũy trang bị / Sát thương duy trì | Ngọc đại pháp sư → Giày kiên cường → Mặt nạ Berith → Khiên huyền thoại → Vương miện Hecate → Trượng hỗn mang | 11390 |

## Đối chiếu tên và ID trang bị

Tên Việt là tên đối chiếu do dự án biên soạn. Tên EN lấy trực tiếp từ languageMap của APK. Cột cấp giữ nguyên bLevel của dữ liệu gốc.

| ID | Tên Việt | Tên EN nguồn | Cấp nguồn | Giá mua |
| --- | --- | --- | --- | --- |
| 1126 | Kiếm Fafnir | Fafnir's Talon | 3 | 2040 |
| 1127 | Kiếm Muramasa | Muramasa | 3 | 1980 |
| 1128 | Rìu Hyoga | Hyoga's Edge | 3 | 1920 |
| 1132 | Quỷ kiếm | The Beast | 3 | 1740 |
| 1133 | Thánh kiếm | Claves Sancti | 3 | 2000 |
| 1134 | Phức hợp kiếm | Omni Arms | 3 | 2150 |
| 1136 | Song đao bão táp | Slikk's Sting | 3 | 2050 |
| 1137 | Thương Longinus | Spear of Longinus | 3 | 2060 |
| 1138 | Nanh Fenrir | Fenrir's Tooth | 3 | 2950 |
| 1142 | Gươm sấm sét | Blitz Blade | 3 | 2020 |
| 1144 | Thương xuyên phá | Rankbreaker | 3 | 2060 |
| 1227 | Quyền trượng Rhea | Rhea's Blessing | 3 | 2220 |
| 1228 | Thập tự kiếm | Zweihander | 3 | 1970 |
| 1231 | Trượng hỗn mang | Staff of Nuul | 2 | 2050 |
| 1232 | Vương miện Hecate | Hecate's Diadem | 3 | 2300 |
| 1233 | Trượng bùng nổ | Boomstick | 3 | 2000 |
| 1234 | Trượng băng | Frosty's Revenge | 3 | 1780 |
| 1235 | Mặt nạ Berith | Berith's Agony | 3 | 2160 |
| 1236 | Gươm tận thế | Apocalypse | 3 | 2190 |
| 1237 | Ngọc đại pháp sư | Orb of the Magi | 3 | 2010 |
| 1238 | Sách thánh | Holy of Holies | 3 | 2990 |
| 1239 | Gươm hiền triết | Soaring Aura | 3 | 2100 |
| 1240 | Dây chuyền lục bảo | Virtue's Necklace | 2 | 1980 |
| 1326 | Khiên Asterion | Asterion's Buckler | 2 | 1600 |
| 1327 | Giáp thống khổ | Mail of Pain | 2 | 1940 |
| 1328 | Nanh Hercules | Hercules' Madness | 2 | 2000 |
| 1331 | Áo choàng thần Ra | Mantle of Ra | 3 | 1950 |
| 1332 | Huyết giáp | Crimson Banner | 3 | 2090 |
| 1333 | Khiên huyền thoại | The Aegis | 3 | 2180 |
| 1334 | Giáp Gaia | Gaia's Standard | 3 | 1960 |
| 1335 | Huân chương Troy | Medallion of Troy | 3 | 2220 |
| 1336 | Khiên thất truyền | Shield of the Lost | 3 | 2100 |
| 1337 | Giáp hộ mệnh | Ancestral Glory | 3 | 2240 |
| 1338 | Giáp cuồng nộ | Odin's Will | 2 | 1820 |
| 1339 | Phù chú trường sinh | Amulet of Longevity | 3 | 2680 |
| 1421 | Giày hộ vệ | Sonic Boots | 2 | 700 |
| 1422 | Giày kiên cường | Gilded Greaves | 2 | 690 |
| 1423 | Giày thuật sĩ | Flashy Boots | 2 | 760 |
| 1424 | Giày phù thủy | Enchanted Kicks | 2 | 790 |
| 1425 | Giày du mục | War Boots | 2 | 660 |
| 1426 | Giày Hermes | Hermes' Select | 2 | 630 |
| 1522 | Rìu Gnoll | Gnoll Cleaver | 2 | 750 |
| 1531 | Gươm Loki | Loki's Curse | 3 | 1500 |
| 1532 | Rìu Leviathan | Leviathan | 3 | 1500 |
| 1533 | Kiếm truy hồn | Soulreaver | 3 | 1500 |
| 11271 | Liềm đoạt mệnh | Death Sickle | 2 | 2000 |
| 11361 | Vuốt hung tàn | Devil's Handshake | 3 | 2070 |
| 12211 | Sách truy hồn | Tome of the Reaper | 2 | 2050 |
| 13310 | Áo choàng băng giá | Frost Cape | 3 | 2020 |

## Nguồn và tái tạo

Nguồn là APK AOV_Offline_Local_1.19.1.1.apk được cung cấp trong workspace, với SHA-256 d895ea6e5ab67581b67b60c90821e442ab3bf4d5ee0bb8202c7910d33115ddee. JSON lưu SHA-256 riêng cho từng tệp nguồn.

Ứng dụng trích tài nguyên gốc từ game_resources.png ra thư mục Resources. Các tệp Databin đã trích được giữ trong analysis/native-data, manifest ở analysis/offline-original. Đây là dữ liệu phân tích cục bộ dùng để tái tạo hướng dẫn.

Công cụ ExtractNative dùng chính bộ unpack ResData của DLL được cung cấp, đọc header 140 byte rồi kiểm tra toàn bộ chiều dài của từng bản ghi. Chạy các lệnh từ thư mục gốc dự án sau khi có tài nguyên native đã trích.

~~~powershell
dotnet build game-data/tools/ExtractNative.csproj
dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Actor/hero.bytes ResHeroCfgInfo analysis/native-data/hero.json
dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Actor/heroSkin.bytes ResHeroSkin analysis/native-data/skins.json
dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Battle/EquipInBattle.bytes ResEquipInBattle analysis/native-data/equipment.json
dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Battle/RecommendEquipInBattle.bytes ResRecommendEquipInBattle analysis/native-data/recommendations.json
node game-data/tools/build-hero-guides.mjs
~~~

Bước tạo hướng dẫn kiểm tra đủ ba bộ cho từng tướng, đủ sáu món mỗi bộ, ID món tồn tại và bInvalid bằng 0. Việc kiểm tra dữ liệu đã hoàn tất cho toàn bộ 198 bộ. Việc chơi một trận riêng bằng từng tướng còn chờ kiểm tra thực tế.

Trong APK vá, HeroPresets.GetDefaultRecommendEquipInfo đọc cấu hình server hợp lệ trước rồi lấy cấu hình native khi cần. ActorServerDataProvider và CCustomRcmdEquipInfo dùng đường đọc mặc định này để truyền đề cử vào trận và hiển thị trong sảnh.
