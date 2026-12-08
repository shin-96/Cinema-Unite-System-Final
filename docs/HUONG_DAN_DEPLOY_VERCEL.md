# Deploy Cinema-Unite-System lên Vercel + ngrok

Mô hình đã kiểm chứng thành công trên repo SportHub: **frontend lên Vercel, backend vẫn chạy trên máy local qua ngrok tunnel**.
Tái sử dụng nguyên xi cách làm của SportHub (`vercel.json`, `.vercelignore`, header `ngrok-skip-browser-warning`, script deploy prebuilt).

Website: https://<ten-project-cua-ban>.vercel.app  <!-- điền URL thật sau khi deploy -->

Backend: https://<ngrok-domain-hien-tai>  <!-- ngrok miễn phí đổi domain mỗi lần restart -->

Frontend chạy trên Vercel. Backend PHP (port 8000), MySQL và ngrok vẫn chạy trên máy của bạn.
Máy phải bật, không sleep; backend + ngrok phải chạy thì website mới dùng đầy đủ chức năng.

## Các file đã chuẩn bị

- `source-code/galaxy-cinema-hub-main/vercel.json`: build Vite, thư mục `dist`, fallback React Router để tải lại đường dẫn không lỗi 404.
- `source-code/galaxy-cinema-hub-main/.vercelignore`: không tải `.env` cục bộ, `node_modules`, `dist`, logs lên Vercel.
- `source-code/galaxy-cinema-hub-main/.env.production`: URL API công khai (domain ngrok), chỉ chứa URL — **không có secret backend**.
- `src/lib/api-client.ts`: tự gửi header `ngrok-skip-browser-warning` khi API là tunnel ngrok miễn phí (bỏ qua trang cảnh báo của ngrok).
- `backend/middleware/CorsMiddleware.php` và `backend/index.php`: cho phép header `ngrok-skip-browser-warning` đi qua CORS preflight (nếu thiếu, trình duyệt chặn request từ web Vercel).
- `scripts/deploy-vercel-cinema.ps1`: build frontend rồi deploy thư mục `dist` theo Vercel Build Output API (`vercel deploy --prebuilt --prod`).

## Cấu hình backend (.env) trước khi dùng web Vercel

- `MOMO_RETURN_URL`: trỏ về website Vercel, ví dụ `https://<vercel-url>/booking/payment`
  (hiện tại trong `.env.example` là `http://localhost:5173/booking/payment`).
- SePay webhook giữ nguyên tunnel ngrok (đăng ký trên my.sepay.vn):
  `https://<ngrok-domain>/api/transactions/sepay/webhook`
- MoMo notify giữ nguyên tunnel ngrok:
  `https://<ngrok-domain>/api/transactions/momo/verify`
- SePay API key, MoMo secret, SMTP và JWT secret chỉ ở backend — **không đưa lên Vercel**.

## Deploy lần đầu

1. Điền domain ngrok hiện tại vào `source-code/galaxy-cinema-hub-main/.env.production`:
   `VITE_API_URL=https://<ngrok-domain>`
2. Mở PowerShell, vào thư mục frontend `source-code\galaxy-cinema-hub-main`, chạy `npx vercel link` **một lần** để liên kết project Vercel.
3. Chạy script deploy từ thư mục gốc repo:
   ```powershell
   & <duong-dan-repo>\scripts\deploy-vercel-cinema.ps1
   ```
   Không cần push GitHub. Script build local rồi deploy bản `dist` đã biên dịch.

## Deploy lại khi sửa frontend / đổi domain ngrok

ngrok miễn phí đổi domain mỗi lần restart. Khi đổi:

1. Sửa `VITE_API_URL` trong `source-code/galaxy-cinema-hub-main/.env.production` thành domain mới.
2. Chạy lại `scripts\deploy-vercel-cinema.ps1` (giá trị `.env.production` được nhúng vào bundle lúc build, nên bắt buộc build + deploy lại).
3. Cập nhật lại callback SePay (`/api/transactions/sepay/webhook`) và MoMo (`/api/transactions/momo/verify`) trên my.sepay.vn / MoMo, rồi restart backend.

## Kiểm chứng sau deploy

- Mở URL Vercel: trang chủ, đăng nhập, danh sách phim/suất chiếu load từ DB.
- DevTools → kiểm tra bundle JS không chứa `localhost:8000`.
- Thanh toán SePay Test: tạo giao dịch hiện QR, dùng `POST /api/transactions/sepay/simulate` để giả lập webhook.
- Không thực hiện thanh toán thật chỉ để kiểm thử website.
