# Sudoku Arena 3.0
Classic, Killer và X Sudoku, 6 mức độ, chơi đơn và đấu 1v1. Node.js thuần, không cần dịch vụ trả phí.
## Render Free
Runtime Node, branch main, build: npm install && npm run build; start: npm start; health: /health. PORT tự lấy từ môi trường. Free Singapore.
## Luật đấu
Điền đúng ô mới +100, sai -50 (sàn 0); lỗi thứ ba xử thua. Tiến độ là số ô trống đang đúng / số ô trống ban đầu. Không gợi ý trong trận đấu. Cả hai nhận cùng đề. Không cần tài khoản.
## Kiểm thử
npm test kiểm tra 18 tổ hợp, luật điểm và hai phiên API. npm run build kiểm tra cú pháp.
## Giới hạn
Độ khó dựa trên số ô và cấu trúc đề, không phải kỹ thuật giải. Trạng thái RAM sẽ mất khi Render restart/ngủ; phòng hết hạn sau 3 giờ không hoạt động. Tiến độ cập nhật khoảng mỗi giây. Không chống được công cụ giải bên ngoài.