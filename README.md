# Portfolio cá nhân của Nguyen Van Phong

[Xem portfolio](https://vanphongdev.github.io/my-portfolio/)

Website tĩnh một trang giới thiệu bản thân, dự án, quá trình học tập, kỹ năng và thông tin liên hệ. Trang được xây dựng bằng HTML, CSS và JavaScript thuần.

Giao diện co giãn theo màn hình, có menu di động, đánh dấu mục đang xem, bộ lọc dòng thời gian và hiệu ứng khi cuộn. Trang hỗ trợ bàn phím và tùy chọn giảm chuyển động của hệ điều hành. Khi tắt JavaScript, các mốc thời gian vẫn hiển thị đầy đủ.


## Cập nhật dự án

Chỉnh [data/projects.json](data/projects.json) trong VS Code rồi push lên `main`. Thứ tự trong mảng là thứ tự trên trang. Đặt `featured` thành `false` để ẩn. Khi Bookly sẵn sàng, có thể thêm một mục như sau và thay phần mô tả bằng tính năng đã hoàn thành.

```json
{
  "repo": "bookly",
  "title": "Bookly",
  "type": "FULL-STACK PROJECT",
  "description": ["A booking platform that connects customers with service providers."],
  "featured": true
}
```

- `repo` là tên repo public của VanPhongdev. Nếu đổi tên repo, sửa trường này. Mỗi phần tử của `description` là một đoạn văn, hỗ trợ in đậm bằng `**...**`.
- Bot tìm ảnh đầu tiên đủ lớn trong README (tối thiểu 480 × 240). Dùng PNG, JPEG hoặc WebP trong repo, hoặc ảnh đính kèm GitHub. Có thể thêm `imageAlt` và `fallback` như News Website. Khi chưa có ảnh, thẻ chỉ hiển thị nội dung.
- Tối đa 8 công nghệ được nhận diện từ badge Shields.io rồi đến GitHub Topics theo danh sách trong `scripts/sync-projects.js`. Muốn tự chọn, thêm `"technologies": ["NestJS", "PostgreSQL"]`. Xóa trường này để bật lại chế độ tự động.
- URL trong mục Website của repo tạo nút Live demo. Trường tùy chọn `report` là đường dẫn đến tệp báo cáo trong repo.

Workflow [Sync projects and deploy portfolio](https://github.com/VanPhongdev/my-portfolio/actions/workflows/sync-projects.yml) chạy khi push lên main, theo lịch 06:37 giờ Việt Nam và khi chọn **Run workflow**. GitHub có thể chạy trễ hơn lịch. Bot chỉ commit thay đổi trong `data/generated.json` và `assets/projects/`. Khi lỗi mạng, bot dùng dữ liệu gần nhất và ghi cảnh báo vào log. Chạy `git pull --ff-only` trước khi chỉnh sửa để lấy các commit của bot.

## Xem trên máy

Dùng Live Server với `index.html` để xem dữ liệu đã lưu. Để xem chính xác bản tĩnh như GitHub Pages, dùng Node.js 22 và chạy `npm run build`, sau đó mở `dist/index.html`. Khi cần lấy dữ liệu mới từ GitHub trên máy, chạy `npm ci` rồi `npm run sync` trước khi build.

## Cấu trúc dự án

```text
.
├── index.html                  Mẫu trang, nội dung cá nhân và metadata
├── data/projects.json          Danh sách dự án do bạn quản lý
├── data/generated.json         Dữ liệu GitHub do bot tạo
├── assets/projects/            Ảnh WebP tự đồng bộ
├── scripts/                    Đồng bộ, xem trước và tạo trang tĩnh
├── style.css                   Bố cục, giao diện và hiệu ứng
├── main.js                     Điều hướng, bộ lọc, hiệu ứng cuộn và năm hiện tại
├── avt.jpg                     Ảnh gốc lưu trữ
├── avt.webp                    Ảnh đại diện trên trang
├── ai-text-similarity.png      Giao diện đối chiếu văn bản của đồ án
├── moviex.webp                 Giao diện trang chủ MovieX
├── tramspace.webp              Giao diện đăng nhập TramSpace
├── news-workflow.svg           Sơ đồ quy trình duyệt bài của News Website
├── portfolio.webp              Ảnh portfolio cũ, hiện không hiển thị
├── favicon.svg                 Logo VP dùng cho tab trình duyệt, Header và Footer
└── README.md                   Mô tả
```
