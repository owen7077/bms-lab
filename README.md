# BMS Lab · HCMUTE
Đề tài 90 — Hệ thống quản lý pin và các phương pháp chẩn đoán trạng thái pin.

## Xem trên máy
Từ thư mục gốc, chạy `python -m http.server 8000 --directory dist` rồi mở http://localhost:8000. Trên Windows có thể dùng `py` thay cho `python`. Website tĩnh đã có sẵn thư viện và phông chữ.

## Chỉnh sửa
- Nội dung và bố cục trong `dist/index.html`, `dist/main.css`, `dist/ui.js`.
- Mô hình 3D và chuyển động trong `dist/model.js`, `dist/motion.js`, `dist/motion.css` và `dist/waves.js`.
- Phòng thí nghiệm trong `dist/lab.js` và `dist/lab.css`. Khi cập nhật CSV, chạy `python prepare.py` để tạo lại `dist/data/lab.js`.
- Danh mục tham khảo trong `dist/sources.js`. Giữ các tệp giấy phép trong fonts và vendor.

## Kiểm tra
Chạy `cd dist` rồi `python ../check.py` để kiểm tra đường dẫn và danh mục nguồn. Kiểm tra thêm các chuyển động và biểu đồ trên cả điện thoại và máy tính. Việc cập nhật kho không tự thay đổi trang đang chạy.
