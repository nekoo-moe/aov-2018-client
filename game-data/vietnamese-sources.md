# Nguồn thuật ngữ tiếng Việt

Bảng thuật ngữ ghép tên tiếng Anh và tiếng Việt theo ID thực thể trong AVIX Data. Nguồn được cố định tại commit 0356594ce912f008cd08ccafd9e92a451f3717cc, ngày 31 tháng 12 năm 2026. Trình tạo kiểm tra SHA-256 của từng tệp nguồn trước khi xuất kết quả. Tệp JSON đối chiếu ghi đầy đủ URL, mã kiểm tra, ID thực thể, mục cần ngữ cảnh và chỉnh sửa biên tập. [Bản nguồn AVIX đã cố định](https://github.com/AoV-IndeX/avix-data/tree/0356594ce912f008cd08ccafd9e92a451f3717cc)

| Nhóm | ID ghép được | Tên có bản dịch khác tiếng Anh | Tên giống nhau | ID cần ngữ cảnh |
| --- | ---: | ---: | ---: | ---: |
| Tướng | 131 | 5 | 126 | 0 |
| Trang bị | 125 | 125 | 0 | 0 |
| Ngọc | 30 | 27 | 0 | 3 |
| Phép bổ trợ | 10 | 10 | 0 | 0 |
| Tổng | 296 | 167 | 126 | 3 |

Lớp trợ giúp phía máy khách chứa 167 tên có bản dịch khác tiếng Anh. Tệp JSON đối chiếu lưu thêm 126 tên tướng giống nhau ở hai ngôn ngữ. ID trong nguồn có dạng zanis, claves-sancti và flicker, dùng để ghép hai ngôn ngữ của AVIX. Nhãn bản 1.19.1.1 được tra cứu theo toàn bộ văn bản tiếng Anh.

Trên bản đồ EN_Garena_SG gồm 26.892 khóa do người dùng cung cấp, bảng thuật ngữ khớp 90 nhãn riêng biệt tại 164 khóa. Phạm vi này gồm 3 tên tướng, 70 tên trang bị, 9 tên ngọc và 8 tên phép bổ trợ. Toàn bộ nhãn khớp đều chỉ chứa tên gọi, với số chữ số bằng 0. Các tên nguồn còn lại có thể được tra cứu khi đi qua lớp trợ giúp phía máy khách.

| Bộ dữ liệu | Nguồn tiếng Anh | Nguồn tiếng Việt |
| --- | --- | --- |
| Tướng | [Tên tướng tiếng Anh](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/en/heroes.json) | [Tên tướng tiếng Việt](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/vi/heroes.json) |
| Trang bị | [Trang bị tiếng Anh](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/en/equipments.json) | [Trang bị tiếng Việt](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/vi/equipments.json) |
| Ngọc | [Ngọc tiếng Anh](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/en/arcanas.json) | [Ngọc tiếng Việt](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/vi/arcanas.json) |
| Phép bổ trợ | [Phép bổ trợ tiếng Anh](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/en/talents.json) | [Phép bổ trợ tiếng Việt](https://raw.githubusercontent.com/AoV-IndeX/avix-data/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/data/vi/talents.json) |

## Cách tra cứu và quyết định biên tập

VietnameseTerms.TryTranslate tìm kiếm nhị phân toàn bộ chuỗi bằng StringComparer.OrdinalIgnoreCase sau khi bỏ khoảng trắng hai đầu. Với nhãn được nhận diện, hàm trả về true cùng tên tiếng Việt. Khi tra cứu thất bại, hàm trả về false và gán chuỗi đầu vào ban đầu cho tham số đầu ra. Khoảng trắng bên trong, dấu câu và toàn bộ phần văn bản bao quanh đều tham gia so khớp.

Bảng thuật ngữ được tạo từ tên thực thể. Mô tả kỹ năng, nội tại trang bị, giá tiền, thời gian hồi và chỉ số chiến đấu thuộc luồng xử lý tài nguyên gốc cùng bản dịch mô tả của bản 1.19.1.1.

Hai nhãn tiếng Anh cần ngữ cảnh được ghi riêng trong tệp đối chiếu.

- Crusader xuất hiện ở cả purple_crusader và teal_crusader với hai tên ngọc tiếng Việt khác nhau.
- Assassin là tên ngọc purple_assassin trong nguồn và đồng thời là nhãn hệ tướng trong giao diện gốc.

Dự án áp dụng một chỉnh sửa chính tả có ghi nguồn. AVIX đặt tên Frosty's Revenge là “Trương Băng”. Bản dịch được tạo dùng “Trượng băng”, khớp thuật ngữ trong bộ tham khảo lấy từ trang Garena đã kiểm tra. Chỉnh sửa này được khai báo rõ trong trình tạo và tệp JSON đối chiếu. [Dữ liệu trang bị tham khảo đã cố định](https://raw.githubusercontent.com/MLuc24/lien-quan-data/d1e0292ea6747e2a887ef132112c6951072679de/data/items.json)

## Tạo lại kết quả

Node.js từ phiên bản 18 có thể tạo lại lớp C# và tệp JSON đối chiếu trực tiếp từ tám tệp văn bản nguồn đã cố định.

    node game-data/tools/build-vietnamese-terms.mjs

Tham số tùy chọn đọc thư mục nghiên cứu đã kiểm chứng. Thư mục này chứa tệp tiếng Việt ở cấp gốc và tệp tiếng Anh tương ứng trong thư mục en.

    node game-data/tools/build-vietnamese-terms.mjs analysis/translations/avix

Cả hai lệnh tạo android-compat/client/VietnameseTerms.cs và game-data/vietnamese-terms.json. Trình tạo sắp xếp tên tiếng Anh bằng phép đổi hoa ASCII, kiểm tra số thực thể cùng mã kiểm tra nguồn và xuất kết quả xác định kèm thông tin xuất xứ.

Lần tạo trực tiếp qua mạng và lần tạo từ thư mục nghiên cứu cho kết quả C# và JSON giống nhau từng byte. Tổng cộng 510 kiểm tra .NET đã đạt, gồm 501 lần tra cứu bằng tên chính xác, chữ hoa và đầu vào đã bỏ khoảng trắng hai đầu, cùng 9 trường hợp cần ngữ cảnh, khớp một phần hoặc khác khoảng trắng. Hai mảng được tạo khớp toàn bộ mục trong tệp JSON đối chiếu. Kiểm tra cú pháp Node cũng đạt. Việc biên dịch thư viện máy khách thuộc quy trình xây dựng Android chung.

## Ghi công và nguồn tham khảo bổ sung

AVIX Data do AoV IndeX duy trì và phát hành theo giấy phép MIT. Tài liệu nguồn mô tả đây là dữ liệu cộng đồng có mức độ hoàn thiện khác nhau theo từng nhóm. Kho cung cấp ID thực thể cùng các trường đã bản địa hóa. Nguyên văn thông báo bản quyền và giấy phép được giữ bên dưới. [Giấy phép đã cố định](https://github.com/AoV-IndeX/avix-data/blob/0356594ce912f008cd08ccafd9e92a451f3717cc/LICENSE) · [Tài liệu dữ liệu đã cố định](https://github.com/AoV-IndeX/avix-data/blob/0356594ce912f008cd08ccafd9e92a451f3717cc/distribution/README.md)

    Copyright (c) 2026 AoV IndeX

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

Thư mục nghiên cứu còn chứa bản MLuc24 ngày 28 tháng 12 năm 2026 tại commit d1e0292ea6747e2a887ef132112c6951072679de. Số lượng kiểm tra được là 130 tướng, 520 mô tả kỹ năng có nội dung, 112 trang bị, 88 ngọc và 9 phép bổ trợ. Mỗi tướng có liên kết về trang Garena chính thức và các trang Fandom. Tên kỹ năng thứ hai của Richter đang để trống. Các mô tả chính thức được giữ trong thư mục nghiên cứu analysis/translations để tham khảo đối chiếu. Mã thu thập dữ liệu dùng giấy phép MIT, dữ liệu trò chơi ghi quyền sở hữu Garena và TiMi Studios, còn cốt truyện, thông tin bên lề và lịch sử cân bằng lấy từ wiki dùng CC BY-SA 3.0. [Kho tham khảo đã cố định](https://github.com/MLuc24/lien-quan-data/tree/d1e0292ea6747e2a887ef132112c6951072679de) · [Giấy phép nguồn tham khảo](https://github.com/MLuc24/lien-quan-data/blob/d1e0292ea6747e2a887ef132112c6951072679de/LICENSE)
