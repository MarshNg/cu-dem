# Thư viện Cú Đêm

Trang đọc sách cổ điển tiếng Việt. HTML, CSS và JavaScript thuần, không cần cài gì để dựng.

Repo này chỉ chứa **phần đọc thử** của mỗi cuốn.

- `index.html`: kệ sách và khung đọc. Danh sách sách nằm ở hằng `NGAN`.
- `doc.js`: chạy trong từng cuốn, nhớ chỗ đang đọc và đổi sáng tối.
- `sach/`: phần đọc thử, mỗi cuốn một file.
- `bia/`, `h/`: bìa và tranh minh hoạ.

Xem thử trên máy: `python3 -m http.server`, rồi mở http://localhost:8000

Bản dịch và chú thích do Claude (AI) làm. Xin đừng chép đăng lại bản dịch. Nguồn và giấy phép của văn bản gốc và tranh ghi ở cuối mỗi cuốn.

Tô màu và ghi chú: `doc.js` vẽ trong sách, `index.html` lưu vào localStorage (`cu-dem-ghi`). Không gửi đi đâu.

Song ngữ và tra từ: phần cuối `doc.js`. Từ điển mã nguồn mở nằm trong `td/`, nguồn và giấy phép ghi ở `td/README.md`.
