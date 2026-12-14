# Đảo sinh nhật 3D

Mở `index.html` để xem đảo sinh nhật 3D trên máy. Để xem bánh ASCII, chọn **Sao** rồi bấm **Kết sao thành chữ** trong Ngân hà kỷ niệm.

## Cá nhân hóa

- Sửa tên, thư, quà của thỏ, lời nhắn và cấu hình pháo hoa trong `birthday/content.js`.
- Thay ảnh trong `birthday/photos/` và giữ tên `01.jpg` đến `06.jpg`, hoặc cập nhật cả tên tệp và chú thích trong danh sách `photos`.
- Chỉnh trình tự bắn trong `birthday/fireworks/show.js` và các hình vẽ trong `birthday/fireworks/patterns.js`.

## Cấu trúc mã nguồn

| Đường dẫn | Nội dung |
| --- | --- |
| `index.html` | Trang chính và thứ tự nạp CSS, JavaScript |
| `birthday/app.js`, `birthday/style.css` | Khởi tạo trang, kết nối sự kiện và giao diện chung |
| `birthday/scene/` | Đảo 3D, mô hình, camera và điểm lấy nét |
| `birthday/ui/` | Bảng điều khiển, nhạc và nhãn đối tượng |
| `birthday/events/` | Bó hoa, bóng bay, thỏ, ngân hà, bánh ASCII trong ngân hà và hiệu ứng thổi nến |
| `birthday/fireworks/` | Mô phỏng pháo hoa, âm thanh, hình vẽ, kịch bản và điều khiển |
| `birthday/vendor/`, `birthday/fonts/`, `birthday/credits.txt` | Thư viện, phông chữ và nguồn tài nguyên |
| `tests/` | Kiểm thử bản build và tương tác trên trình duyệt |

## Build và kiểm thử

Chạy `node build.mjs` từ thư mục gốc để tạo `dist/`. Vercel dùng cùng lệnh này theo `vercel.json` và phục vụ trang 3D tại `/`. Hãy chỉnh sửa mã nguồn ở thư mục gốc vì bản build sẽ ghi đè nội dung trong `dist/`.

Để chạy kiểm thử với Node.js 22 trở lên, cài Playwright và Chromium lần đầu rồi chạy `npm test`.

```sh
npm ci
npx playwright install chromium
npm test
```

Bài kiểm thử tự build và mở tệp cục bộ trong Chromium ở kích thước máy tính và điện thoại. Không cần khởi động máy chủ.
