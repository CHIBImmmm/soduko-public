# Sudoku Arena 5.3
Classic, Killer, X, Thermo, Wordoku, Samurai, Mini 4×4, Mini 6×6 và Mega 16×16 với 8 độ khó: Dễ, Trung bình, Khó, Cực khó, Chuyên gia, Bậc thầy, Huyền thoại, Thần cấp.
## Thi đấu
Tạo phòng tối đa 2, 3, 4 hoặc 5 người. Chủ phòng bắt đầu khi ít nhất 2 người tham gia. Điền đúng ô mới +100 điểm, sai -50 (sàn 0). Ai sai 3 lần bị loại riêng và những người khác tiếp tục. Người hoàn thành chính xác đầu tiên thắng; mọi người khác vẫn chơi đến khi tự hoàn thành hoặc bị loại. Không tự động thắng khi chỉ còn một người đang chơi. Các hạng còn lại xếp theo trạng thái, tiến độ, điểm, lỗi; những người bị loại xếp theo thời điểm bị loại (muộn hơn xếp cao hơn). Tất cả dùng chung đề và mốc giờ, không cần đăng nhập.
## Render Free
Runtime Node, branch main, build: npm install && npm run build; start: npm start; health: /health. PORT tự lấy từ môi trường. Free Singapore. Không cần dịch vụ trả phí.
## Kiểm thử
npm run build kiểm tra cú pháp và chạy npm test: 60 tổ hợp đề mẫu (24 cũ, 32 biến thể thường, hai mức đầu/cuối của Samurai và Mega), có nghiệm duy nhất, các phòng 2–5 người, đồng bộ đề/giờ, chấm điểm, loại người chơi và xếp hạng. 
## Giới hạn
Độ khó dựa trên số ô cho sẵn, cấu trúc vùng Killer và độ phức tạp tìm kiếm; mục tiêu số ô có thể thay đổi để đảm bảo nghiệm duy nhất. Các cấp cao có thể chồng lấn về độ khó thực tế. Không phải phân loại theo kỹ thuật giải Sudoku của con người. Phòng lưu trong RAM, hết hạn sau 3 giờ không hoạt động, mất khi máy chủ khởi động lại. Tiến độ cập nhật khoảng mỗi giây. Không chống được công cụ giải bên ngoài.
## Đấu phép (tùy chọn khi tạo phòng)
Mỗi phép một lần mỗi trận, chọn đối thủ còn hoạt động. Màn sương 8 giây, Đảo bàn 12 giây (chỉ xoay cách hiển thị), Bùa tẩy tối đa 3 ô đã điền, Đóng băng 4 giây (server khóa nhập), Nhiễu phím 10 giây, Lá chắn chặn một phép tiếp theo. Bùa tẩy không làm mất mạng hay điểm đã tích lũy; không thể ghi điểm lặp. Hiệu ứng hiển thị không phải bảo mật chống gian lận. Tất cả phép đặt lại khi chơi lại. Độ khó ở lưới nhỏ có thể trùng lặp do giới hạn số ô. Với Samurai và Mega có giới hạn tìm kiếm để đảm bảo máy chủ không tốn quá nhiều tài nguyên, số ô gợi ý có thể cao hơn mục tiêu.

## Về đích độc lập và hướng dẫn
Thứ hạng hoàn thành ghi nhận theo thứ tự về đích. Cả phòng chỉ kết thúc khi không còn ai đang giải. Người hết mạng được mở bản học riêng, giữ ô đúng và bỏ ô sai. Gợi ý ứng viên duy nhất, vị trí duy nhất, ràng buộc Killer/Thermo/X và thử nhánh khi cần; nếu giới hạn tìm kiếm không chứng minh hết, ghi rõ gợi ý từ nghiệm đã xác minh. Gợi ý không thay đổi điểm, tiến độ, mạng hoặc xếp hạng trận. Chỉ phiên hết mạng được phép gọi API hướng dẫn; người chơi vẫn có thể tự chia sẻ đáp án ngoài trò chơi.

## Sau khi hết mạng (5.2)
Người chơi tự chọn giải tiếp không tính điểm hoặc hướng dẫn từng ô; có thể chuyển qua lại trên một bản sao riêng của bàn chơi. Các ô đúng được giữ, ô sai ban đầu xóa. Ô sai mới chỉ đánh dấu đỏ, không trừ mạng hay điểm. Kết quả chính thức không đổi. Áp dụng cả chơi đơn và phòng online; người đang thi đấu không có quyền truy cập API luyện tập. Tiến độ luyện tập riêng không được đưa vào bảng xếp hạng.

## Hiển thị bàn chơi (5.3)
Bấm kính lúp cạnh đồng hồ để phóng to, kéo trên màn hình cảm ứng hoặc cuộn trong khung để xem các ô khác. Bấm lần nữa để xem toàn bàn. Khi chọn một ô Killer, cả vùng được tô sáng và viền nét đứt đậm lên. Tổng vùng nằm riêng ở góc. Nhiệt kế màu xanh ngọc bắt đầu ở đầu tròn, hai đường chéo X màu tím và bốn khối dùng chung của Samurai có nền xanh nhạt.

Lưới và các ký hiệu cùng dùng tọa độ SVG, mỗi ô rộng 100 đơn vị. Chạy `node board.test.js` để kiểm tra viền vùng Killer ở các góc lồi, góc lõm, biên bàn và vùng có lỗ.
