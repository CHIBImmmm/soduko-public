# Sudoku Arena 4.0
Classic, Killer và X Sudoku với 8 độ khó: Dễ, Trung bình, Khó, Cực khó, Chuyên gia, Bậc thầy, Huyền thoại, Thần cấp.
## Thi đấu
Tạo phòng tối đa 2, 3, 4 hoặc 5 người. Chủ phòng bắt đầu khi ít nhất 2 người tham gia. Điền đúng ô mới +100 điểm, sai -50 (sàn 0). Ai sai 3 lần bị loại riêng và những người khác tiếp tục. Người hoàn thành chính xác đầu tiên hoặc người cuối cùng chưa bị loại là người thắng. Các hạng còn lại xếp theo trạng thái, tiến độ, điểm, lỗi; những người bị loại xếp theo thời điểm bị loại (muộn hơn xếp cao hơn). Tất cả dùng chung đề và mốc giờ, không cần đăng nhập.
## Render Free
Runtime Node, branch main, build: npm install && npm run build; start: npm start; health: /health. PORT tự lấy từ môi trường. Free Singapore. Không cần dịch vụ trả phí.
## Kiểm thử
npm run build kiểm tra cú pháp và chạy npm test: 24 tổ hợp đề có nghiệm duy nhất, các phòng 2–5 người, đồng bộ đề/giờ, chấm điểm, loại người chơi và xếp hạng. 
## Giới hạn
Độ khó dựa trên số ô cho sẵn, cấu trúc vùng Killer và độ phức tạp tìm kiếm; mục tiêu số ô có thể thay đổi để đảm bảo nghiệm duy nhất. Các cấp cao có thể chồng lấn về độ khó thực tế. Không phải phân loại theo kỹ thuật giải Sudoku của con người. Phòng lưu trong RAM, hết hạn sau 3 giờ không hoạt động, mất khi máy chủ khởi động lại. Tiến độ cập nhật khoảng mỗi giây. Không chống được công cụ giải bên ngoài.