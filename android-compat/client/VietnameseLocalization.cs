using System;
using System.Collections.Generic;
using System.Reflection;

namespace Aov.PcClient
{
    public static class VietnameseLocalization
    {
        private static readonly Dictionary<string, string> Phrases = CreatePhrases();

        public static string Translate(string key, string fallback)
        {
            try
            {
                if (!string.IsNullOrEmpty(key))
                {
                    string native = CTextManager.GetLanText(key, BundleIdentification.Language.VN);
                    if (!string.IsNullOrEmpty(native) && native != key && native != key + "_VN") return native;
                }
                string translated;
                if (VietnameseTerms.TryTranslate(fallback, out translated)) return translated;
                if (!string.IsNullOrEmpty(fallback) && Phrases.TryGetValue(fallback.Trim(), out translated)) return translated;
                if (!string.IsNullOrEmpty(key) && Phrases.TryGetValue(key, out translated)) return translated;
            }
            catch (Exception) { }
            return fallback;
        }

        public static void Apply()
        {
            foreach (string fieldName in new string[] { "mDictionary", "mXlsDictionary" })
            {
                FieldInfo field = typeof(Localization).GetField(fieldName, BindingFlags.Static | BindingFlags.NonPublic);
                if (field == null) continue;
                Dictionary<string, string> dictionary = field.GetValue(null) as Dictionary<string, string>;
                if (dictionary == null) continue;
                foreach (string key in new List<string>(dictionary.Keys))
                    dictionary[key] = Translate(key, dictionary[key]);
            }
        }

        private static Dictionary<string, string> CreatePhrases()
        {
            Dictionary<string, string> phrases = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            string[] entries = new string[] {
                "Main Menu|Sảnh chính", "Casual Match|Đấu thường", "Ranked Match|Đấu hạng",
                "Training Camp|Khu huấn luyện", "Daily Battle Rewards|Thưởng đấu mỗi ngày",
                "Shop|Cửa hàng", "Heroes|Tướng", "Hero|Tướng", "Arcana|Ngọc bổ trợ",
                "Armory|Trang bị", "Backpack|Túi đồ", "Guild|Hội", "First Win|Thắng trận đầu",
                "OK|Đồng ý", "Confirm|Xác nhận", "Cancel|Hủy", "Yes|Có", "No|Không",
                "Back|Quay lại", "Close|Đóng", "Exit|Thoát", "Quit|Thoát", "Continue|Tiếp tục",
                "Next|Tiếp", "Previous|Trước", "Retry|Thử lại", "Refresh|Làm mới", "Save|Lưu",
                "Apply|Áp dụng", "Reset|Đặt lại", "Default|Mặc định", "Search|Tìm kiếm",
                "Select|Chọn", "Selected|Đã chọn", "Complete|Hoàn tất", "Completed|Đã hoàn tất",
                "Loading|Đang tải", "Loading...|Đang tải...", "Connecting...|Đang kết nối...",
                "Reconnecting...|Đang kết nối lại...", "Login|Đăng nhập", "Log in|Đăng nhập",
                "Logout|Đăng xuất", "Log out|Đăng xuất", "Account|Tài khoản", "Username|Tên đăng nhập",
                "Password|Mật khẩu", "Player Name|Tên người chơi", "Create Account|Tạo tài khoản",
                "Create|Tạo", "Enter|Vào", "Start|Bắt đầu", "Start Game|Bắt đầu chơi", "Play|Chơi",
                "Tap to Start|Chạm để bắt đầu", "Server|Máy chủ", "Select Server|Chọn máy chủ",
                "Online|Trực tuyến", "Offline|Ngoại tuyến", "Network Error|Lỗi mạng",
                "Connection Failed|Kết nối thất bại", "Connection Lost|Mất kết nối",
                "Disconnected|Đã ngắt kết nối", "Reconnect|Kết nối lại", "Please wait...|Vui lòng chờ...",
                "Download|Tải xuống", "Downloading...|Đang tải xuống...", "Update|Cập nhật",
                "Notice|Thông báo", "Error|Lỗi", "Success|Thành công", "Failed|Thất bại",
                "Lobby|Sảnh", "Home|Trang chủ", "Battle|Trận đấu", "Match|Trận đấu",
                "Matchmaking|Ghép trận", "Matching...|Đang ghép trận...", "Find Match|Tìm trận",
                "Ready|Sẵn sàng", "Not Ready|Chưa sẵn sàng", "Invite|Mời", "Accept|Chấp nhận",
                "Decline|Từ chối", "Create Room|Tạo phòng", "Join Room|Vào phòng", "Leave Room|Rời phòng",
                "Room|Phòng", "Room Name|Tên phòng", "Room ID|Mã phòng", "Team|Đội",
                "My Team|Đội mình", "Enemy Team|Đội địch", "Teammates|Đồng đội", "Friends|Bạn bè",
                "Friend|Bạn bè", "Add Friend|Kết bạn", "Friend Requests|Lời mời kết bạn",
                "Chat|Trò chuyện", "Send|Gửi", "Spectate|Theo dõi", "Custom|Tùy chọn",
                "Ranked|Đấu hạng", "Quick Match|Đấu thường", "Training|Huấn luyện",
                "Practice|Luyện tập", "Tutorial|Hướng dẫn", "Play vs. AI|Đấu với máy",
                "Beginner|Tân thủ", "Easy|Dễ", "Normal|Thường", "Hard|Khó",
                "Select Hero|Chọn tướng", "Hero Selection|Chọn tướng", "Skin|Trang phục",
                "Skins|Trang phục", "Owned|Đã sở hữu", "Buy|Mua", "Purchase|Mua", "Sell|Bán",
                "Free|Miễn phí", "Gold|Vàng", "Gems|Ruby", "Vouchers|Quân huy", "Store|Cửa hàng",
                "Voucher Shop|Cửa hàng Quân huy", "Gem Shop|Cửa hàng Ruby",
                "Hot|Nổi bật", "Daily Offers|Ưu đãi mỗi ngày", "Daily Offer|Ưu đãi mỗi ngày",
                "Daily Sale|Ưu đãi mỗi ngày", "Limited|Giới hạn", "Limited Time|Có thời hạn",
                "All|Tất cả", "All Heroes|Tất cả tướng", "All Skins|Tất cả trang phục",
                "Not Owned|Chưa sở hữu", "Unowned|Chưa sở hữu", "Already Owned|Đã sở hữu",
                "Price|Giá", "Original Price|Giá gốc", "Discount|Giảm giá", "Quantity|Số lượng",
                "Sold Out|Đã bán hết", "Insufficient Gold|Không đủ vàng",
                "Insufficient Gems|Không đủ Ruby", "Insufficient Vouchers|Không đủ Quân huy",
                "Equipment|Trang bị", "Items|Vật phẩm", "Talents|Phép bổ trợ", "Abilities|Kỹ năng",
                "Tank|Đỡ đòn", "Warrior|Đấu sĩ", "Mage|Pháp sư", "Assassin|Sát thủ",
                "Marksman|Xạ thủ", "Support|Trợ thủ", "Initiator|Mở giao tranh",
                "Difficulty|Độ khó", "Proficiency|Thông thạo", "Lineup Analysis|Phân tích đội hình",
                "Not enough warriors|Thiếu đấu sĩ", "Not enough tanks|Thiếu tướng đỡ đòn",
                "Not enough mages|Thiếu pháp sư", "Not enough marksmen|Thiếu xạ thủ",
                "Arcana Page 1|Trang ngọc 1", "Arcana Page 2|Trang ngọc 2",
                "Armoury scheme 1|Bộ trang bị 1", "Armoury scheme 2|Bộ trang bị 2",
                "Armoury scheme 3|Bộ trang bị 3", "First Win Reward|Thưởng thắng trận đầu",
                "Skills|Kỹ năng", "Attack|Tấn công", "Defense|Phòng thủ", "Magic|Phép thuật",
                "Movement|Di chuyển", "Health|Máu", "Mana|Năng lượng", "Damage|Sát thương",
                "Physical Damage|Sát thương vật lý", "Magic Damage|Sát thương phép",
                "True Damage|Sát thương chuẩn", "Cooldown|Hồi chiêu", "Attack Speed|Tốc đánh",
                "Movement Speed|Tốc chạy", "Level|Cấp", "Upgrade|Nâng cấp", "Unlock|Mở khóa",
                "Attack Damage|Công vật lý", "Ability Power|Công phép", "Armor|Giáp",
                "Magic Defense|Giáp phép", "Magic Resistance|Giáp phép", "Max HP|Máu tối đa",
                "HP Regen|Hồi máu", "Mana Regen|Hồi năng lượng", "Life Steal|Hút máu",
                "Critical Chance|Tỷ lệ chí mạng", "Cooldown Reduction|Giảm hồi chiêu",
                "Armor Pierce|Xuyên giáp", "Magic Pierce|Xuyên giáp phép",
                "Base Damage|Sát thương cơ bản", "Passive|Nội tại", "Active|Kích hoạt",
                "Locked|Chưa mở khóa", "Details|Chi tiết", "Description|Mô tả", "Statistics|Chỉ số",
                "Recommended|Đề cử", "Settings|Cài đặt", "General|Chung", "Graphics|Đồ họa",
                "Sound|Âm thanh", "Audio|Âm thanh", "Controls|Điều khiển", "Language|Ngôn ngữ",
                "Vietnamese|Tiếng Việt", "English|Tiếng Anh", "Music|Nhạc nền",
                "Sound Effects|Hiệu ứng âm thanh", "Voice|Giọng nói", "Volume|Âm lượng",
                "Brightness|Độ sáng", "High|Cao", "Medium|Trung bình", "Low|Thấp", "On|Bật", "Off|Tắt",
                "Enabled|Đã bật", "Disabled|Đã tắt", "Left|Trái", "Right|Phải", "Target|Mục tiêu",
                "Camera|Góc nhìn", "Sensitivity|Độ nhạy", "Surrender|Đầu hàng",
                "Return to Lobby|Về sảnh", "Leave Battle|Rời trận", "Resume|Tiếp tục",
                "Victory|Chiến thắng", "Defeat|Thất bại", "Draw|Hòa", "Kills|Hạ gục",
                "Deaths|Bị hạ", "Assists|Hỗ trợ", "Score|Điểm", "Rewards|Phần thưởng",
                "Results|Kết quả", "Battle Results|Kết quả trận đấu", "Match History|Lịch sử đấu",
                "Respawn|Hồi sinh", "Recall|Biến về", "Retreat|Rút lui", "Rally|Tập hợp",
                "Attack!|Tấn công!", "Defend!|Phòng thủ!", "Well played!|Chơi hay lắm!",
                "Thanks!|Cảm ơn!", "Time|Thời gian", "Remaining|Còn lại", "Report|Tố cáo",
                "Block|Chặn", "Unblock|Bỏ chặn", "Daily|Hằng ngày", "Missions|Nhiệm vụ",
                "Events|Sự kiện", "Mail|Thư", "Collect|Nhận", "Collect All|Nhận tất cả",
                "Claim|Nhận", "Claim All|Nhận tất cả", "Inventory|Túi đồ", "Profile|Hồ sơ",
                "Level {0}|Cấp {0}", "Loading... {0}%|Đang tải... {0}%"
            };
            foreach (string entry in entries)
            {
                int separator = entry.IndexOf('|');
                phrases[entry.Substring(0, separator)] = entry.Substring(separator + 1);
            }
            return phrases;
        }
    }
}
