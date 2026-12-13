# Portfolio cá nhân của Nguyen Van Phong

Website tĩnh một trang giới thiệu bản thân, dự án, quá trình học tập, kỹ năng và thông tin liên hệ. Trang dùng HTML, CSS và JavaScript thuần, không cần cài dependency hoặc build.

Giao diện co giãn theo màn hình, có menu di động, đánh dấu mục đang xem, bộ lọc dòng thời gian và hiệu ứng khi cuộn. Trang hỗ trợ bàn phím và tùy chọn giảm chuyển động của hệ điều hành. Khi tắt JavaScript, các mốc thời gian vẫn hiển thị đầy đủ.


## Cấu trúc dự án

```text
.
├── index.html      Nội dung, liên kết và metadata
├── style.css       Bố cục, giao diện và hiệu ứng
├── main.js         Điều hướng, bộ lọc, hiệu ứng cuộn và năm hiện tại
├── avt.jpg         Ảnh gốc lưu trữ
├── avt.webp        Ảnh đại diện trên trang
├── ai-text-similarity.png  Giao diện đối chiếu văn bản của đồ án
├── tramspace.webp  Giao diện đăng nhập TramSpace
├── news-workflow.svg  Sơ đồ quy trình duyệt bài của News Website
├── portfolio.webp  Ảnh minh họa portfolio
├── favicon.svg     Logo VP dùng cho tab trình duyệt, Header và Footer
└── README.md       Hướng dẫn này
```

## Download CV

Chia sẻ riêng tệp PDF trên Google Drive cho bất kỳ ai có đường liên kết với quyền xem và cho phép tải xuống. Trong `index.html`, thay `GOOGLE_DRIVE_URL` bằng liên kết chia sẻ, rồi bỏ hai dòng `<!--` và `-->` bao quanh thẻ `a` của CV. Nút sẽ mở Drive ở tab mới để người xem tải PDF.

Tệp `cv.pdf` ở thư mục gốc được Git bỏ qua. Khi triển khai thủ công, không tải tệp này lên máy chủ.
