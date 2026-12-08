# 🎬 Hướng Dẫn Chạy Dự Án Galaxy Cinema

## ✅ Đã hoàn thành:
- ✓ Tạo file `.env` cho Backend
- ✓ Tạo file `.env` cho Frontend  
- ✓ Cài đặt npm packages cho Frontend

---

## 🗄️ BƯỚC 1: Chuẩn bị Database

### 1.1. Cài đặt XAMPP
- Download XAMPP từ: https://www.apachefriends.org/
- Cài đặt và khởi động **Apache** và **MySQL**

### 1.2. Tạo Database
1. Mở phpMyAdmin: http://localhost/phpmyadmin
2. Tạo database mới:
   ```sql
   CREATE DATABASE galaxy_cinema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

### 1.3. Import Schema
- Import file: `backend\database\dump_schema.sql` vào database `galaxy_cinema`
- Hoặc chạy các migrations trong: `backend\database\migrations\`

---

## 🚀 BƯỚC 2: Chạy Backend (PHP)

### Cách 1: Dùng XAMPP
1. Copy thư mục `backend` vào `C:\xampp\htdocs\`
2. Truy cập: http://localhost/backend/
3. Test API: http://localhost/backend/api/health

### Cách 2: Dùng PHP Built-in Server (Port 8000)
Mở Terminal/PowerShell trong thư mục backend:
```powershell
cd c:\Cinema-Booking-System\backend
php -S localhost:8000
```

**URL Backend:** http://localhost:8000

---

## 🎨 BƯỚC 3: Chạy Frontend (React + Vite)

Mở Terminal mới trong thư mục frontend:
```powershell
cd c:\Cinema-Booking-System\source-code\galaxy-cinema-hub-main
npm run dev
```

**URL Frontend:** http://localhost:5173

---

## 🔧 Cấu hình quan trọng

### Backend `.env` (đã tạo)
```
DB_HOST=localhost
DB_NAME=galaxy_cinema
DB_USERNAME=root
DB_PASSWORD=12345678
```

### Frontend `.env` (đã tạo)
```
VITE_API_URL=http://localhost:8000
```

---

## ⚠️ Lưu ý về Ngrok (cho Payment Webhooks)

File .env backend có 2 URL ngrok:
```
MOMO_NOTIFY_URL=https://dartingly-fossillike-keesha.ngrok-free.dev/api/transactions/momo/verify
VNPAY_NOTIFY_URL=https://dartingly-fossillike-keesha.ngrok-free.dev/api/transactions/vnpay/ipn
```

**Mỗi lần chạy ngrok mới, bạn phải:**
1. Chạy ngrok: `ngrok http 8000`
2. Copy URL mới từ ngrok
3. Cập nhật 2 dòng trên trong file `backend\.env`

---

## 🧪 Kiểm tra sau khi chạy

### 1. Test Backend API
```
http://localhost:8000/api/health
```
Kết quả mong đợi:
```json
{
  "status": "OK",
  "message": "Galaxy Cinema API is running"
}
```

### 2. Test Frontend
```
http://localhost:5173
```
Trang chủ Galaxy Cinema sẽ hiển thị

### 3. Test Database Connection
Truy cập bất kỳ API endpoint nào, ví dụ:
```
http://localhost:8000/api/movies
http://localhost:8000/api/cinemas
```

---

## 🔑 Tài khoản mặc định (sau khi import DB)

| Role    | Email                | Password |
|---------|---------------------|----------|
| Admin   | admin@galaxy.vn     | password |
| Manager | manager@galaxy.vn   | password |
| Staff   | staff@galaxy.vn     | password |

⚠️ **Đổi mật khẩu ngay sau khi login!**

---

## 📦 Các lệnh thường dùng

### Frontend
```powershell
cd c:\Cinema-Booking-System\source-code\galaxy-cinema-hub-main

npm run dev          # Chạy development server
npm run build        # Build production
npm run preview      # Preview production build
npm run lint         # Check lỗi code
```

### Backend (PHP Built-in)
```powershell
cd c:\Cinema-Booking-System\backend
php -S localhost:8000
```

---

## 🐛 Troubleshooting

### Lỗi: Cannot connect to database
- Kiểm tra MySQL đã chạy chưa (XAMPP)
- Kiểm tra username/password trong `backend\.env`
- Kiểm tra database `galaxy_cinema` đã tạo chưa

### Lỗi: CORS Error
- Kiểm tra `VITE_API_URL` trong `frontend\.env` = `http://localhost:8000`
- Kiểm tra backend đang chạy đúng port 8000

### Lỗi: 404 Not Found (Backend)
- Nếu dùng XAMPP, đảm bảo copy backend vào `htdocs`
- Nếu dùng PHP built-in, đảm bảo đang chạy trong thư mục `backend`

### Payment Webhook không hoạt động
- Bạn PHẢI dùng ngrok để expose backend ra internet
- Cập nhật URL mới vào `MOMO_NOTIFY_URL` và `VNPAY_NOTIFY_URL`

---

## 📚 Tài liệu thêm

- **Backend Architecture**: `backend\BACKEND_ARCHITECTURE_EXPLAINED.md`
- **Frontend Permissions**: `FRONTEND_PERMISSIONS_UI.md`
- **Admin Role Management**: `ADMIN_ROLE_MANAGEMENT.md`
- **AWS Deployment**: `AWS_DEPLOYMENT_GUIDE.md`

---

## ✨ Tính năng chính

- 🎫 Đặt vé xem phim online
- 💳 Thanh toán MoMo, VNPay, Visa
- 🎁 Hệ thống loyalty points & voucher
- 📊 Admin dashboard với báo cáo doanh thu
- 👥 Quản lý phân quyền (Admin, Manager, Staff, Customer)
- 🍿 Đặt đồ ăn kèm (Concessions)
- ⭐ Đánh giá phim
- 📧 Gửi email thông báo
- 🗺️ Bản đồ rạp chiếu (MapTiler + OpenRouteService)

---

**Good luck! 🚀**
