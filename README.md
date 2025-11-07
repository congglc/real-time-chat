# BÀI TẬP LỚN: LẬP TRÌNH MẠNG  

## Ứng dụng Web Chat Realtime sử dụng Socket.IO

---

## 🧑‍💻 THÔNG TIN NHÓM

| STT | Họ và Tên | MSSV | Email | Đóng góp |
|-----|-----------|------|-------|----------|
| 1 | Lý Chí Công | B22DCCN088 | lychiconga6k12@gmail.com | kết nối client với server|
| 2 | Phạm Văn Đức | B22DCCN244 | pduc9440@gmail.com | server |
| 3 | Đỗ Tuấn Nghĩa | B22DCCN604 | dtn752k4@gmail.com | client |

**Tên nhóm:** Nhóm 01  – Lập trình mạng  
**Chủ đề đã đăng ký:** (…)

---

## 🧠 MÔ TẢ HỆ THỐNG

Đây là một ứng dụng chat realtime cho phép người dùng:
- Đăng ký/Đăng nhập tài khoản
- Thêm bạn và quản lý danh sách bạn
- Tạo phòng chat nhóm hoặc chat 1-1 với bạn
- Gửi/nhận tin nhắn realtime
- Xem trạng thái online/offline của bạn

**Cấu trúc logic tổng quát:**
```
client  <-->  server  <-->  database
```

**Sơ đồ hệ thống:**

![System Diagram](./statics/diagram.png)

---

## ⚙️ CÔNG NGHỆ SỬ DỤNG

| Thành phần | Công nghệ | Ghi chú |
|------------|-----------|---------|
| Server | Node.js 20 + TypeScript + Socket.IO | API |
| Client | React.js + Axios | Giao tiếp HTTP |
| Database | MongoDB | Lưu trữ dữ liệu tạm thời |

---

## 🚀 HƯỚNG DẪN CHẠY DỰ ÁN

### 1. Clone repository
```bash
git clone https://github.com/jnp2018/mid-project-088244604.git
cd mid-project-088244604
```

### 2. Cài đặt dependencies cho server
```bash
cd source/server
npm install
```

### 3. Cài đặt dependencies cho client
```bash
cd source/client
npm install
```

### 4. Tạo file .env và cấu hình cho server (source/server/.env)
```bash
PORT=8080

MONGO_URI=mongodb+srv://pduc96421:Ducno96421@cluster0.fhph4.mongodb.net/ltm
JWT_SECRET=Ducno96421

CLOUDINARY_CLOUD_NAME = dzshfubel
CLOUDINARY_API_KEY= 756695726913226
CLOUDINARY_API_SECRET= ROJ9deD5nuhvdu1GHG7VtnE28fY

CORS_ORIGIN=http://localhost:3000
```

### 5. Tạo file .env và cấu hình cho client (source/client/.env)
```bash
REACT_APP_API_URL=http://localhost:8080/api/v1
REACT_APP_SOCKET_URL=http://localhost:8080
```

### 6. Chạy server
```bash
cd source/server
npm run start
```

### 7. Chạy client
```bash
cd source/client
npm run start
```

---

## 🔗 GIAO TIẾP (GIAO THỨC SỬ DỤNG)

| Endpoint | Method | Input | Output |
|----------|--------|-------|--------|
| `/api/v1/auth/login` | POST | `{"username": "congly123","password": "12345678"}` | `{"status":"ok"}` |
| `/api/v1/auth/register` | POST | `{"username": "B","password": "123456","email": "B@gmail.com"}` | `{...}` |
| `/api/v1/users/not-friend` | GET | — | `{"status":"ok"}` |
| `/api/v1/users/request` | GET | —  | `{...}` |
| `/api/v1/users/accept` | GET | — | `{"status":"ok"}` |
| `/api/v1/users/friends` | GET | —  | `{...}` |
| `/api/v1/users/add-friend/:userId` | POST | — | `{"status":"ok"}` |
| `/api/v1/users/cancel-friend/:userId` | POST | `{...}` | `{...}` |
| `/api/v1/users/refuse-friend/:userId` | POST | — | `{"status":"ok"}` |
| `/api/v1/users/accept-friend/:userId` | POST | `{...}` | `{...}` |
| `/api/v1/users/delete-friend/:userId` | DEL | — | `{"status":"ok"}` |
| `/api/v1/users/search?username` | GET | —  | `{...}` |
| `/api/v1/users/profile` | GET | — | `{"status":"ok"}` |
| `/api/v1/room-chat/create` | POST | `{"title": "group 2","usersId": ["6867c351a35c7f49bb4deec4","686bdc0f86edb02b943cfe49","686bdc0f86edb02b943cfe4c","686bdc0f86edb02b943cfe4d"]}` | `{...}` |
| `/api/v1/room-chat/list-room` | GET | — | `{"status":"ok"}` |
| `/api/v1/room-chat/info/:roomId` | GET | —  | `{...}` |
| `/api/v1/room-chat/update/:roomId` | PATCH | — | `{"status":"ok"}` |
| `/api/v1/room-chat/add-user/:roomId` | POST | `{"usersId": ["68624bdda7715a6961ddd9d9"]}` | `{...}` |
| `/api/v1/room-chat/:roomId/users/:userId` | DEL | — | `{"status":"ok"}` |
| `/api/v1/room-chat/:roomId/leave` | DEL | `{...}` | `{...}` |
| `/api/v1/room-chat/:roomId/change-super-admin/:userId` | PATCH | — | `{"status":"ok"}` |
| `/api/v1/room-chat/:roomId/change-role-room` | PATCH | `{"target_user_id": "685cc105413f498a923392c0","new_role": "user"}` | `{...}` |
| `/api/v1/room-chat/:roomId/users` | GET | — | `{"status":"ok"}` |
| `/api/v1/room-chat/:roomId/users-not-in-room` | GET | `—  | `{...}` |
| `/api/v1/room-chat/group` | GET | — | `{"status":"ok"}` |
| `/api/v1/room-chat/friend` | GET | —  | `{...}` |
| `/api/v1/messages/send/:roomId` | POST | `{"content": "abc"}` | `{...}` |
| `/api/v1/messages/:roomId` | GET | — | `{"status":"ok"}` |
| `/api/v1/messages/:messageId` | DEL | `{...}` | `{...}` |
| `/api/v1/messages/send-file/:roomId` | POST | — | `{"status":"ok"}` |
| `/api/v1/messages/update/:mesageId` | PATCH | `{"content": "hello"}` | `{...}` |
| `/api/v1/messages/delete-multiple` | DEL | — | `{"status":"ok"}` |

---

## 📊 KẾT QUẢ THỰC NGHIỆM

> Đưa ảnh chụp kết quả hoặc mô tả log chạy thử.

![Demo Result](./statics/result.png)

---

## 🧩 CẤU TRÚC DỰ ÁN
```
MID-PROJECT-088244604/
│
├── README.md
├── INSTRUCTION.md
│
├── statics/
│   ├── diagram.png
│   └── logo.png
│
└── source/
    ├── .gitignore
    ├── .prettierrc
    │
    ├── client/
    │   ├── README.md
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── jsconfig.json
    │   ├── .env
    │   ├── node_modules/
    │   │
    │   ├── public/
    │   │
    │   └── src/
    │       ├── index.js
    │       ├── router.js
    │       │
    │       ├── pages/
    │       │   └── user/
    │       │       ├── chat/
    │       │       ├── friends/
    │       │       ├── header/
    │       │       ├── login/
    │       │       ├── notifications/
    │       │       ├── profile/
    │       │       ├── signup/
    │       │       └── theme/
    │       │
    │       ├── services/
    │       ├── style/
    │       └── utils/
    │
    ├── server/
    │   ├── README.md
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── tsconfig.json
    │   ├── .env
    │   ├── node_modules/
    │   │
    │   ├── index.ts
    │   │
    │   ├── api_v1/
    │   │   ├── controllers/
    │   │   ├── models/
    │   │   └── routes/
    │   │
    │   ├── config/
    │   ├── middlewares/
    │   ├── seeds/
    │   ├── sockets/
    │   └── validates/
    │
    └── 

---

## 🧩 HƯỚNG PHÁT TRIỂN THÊM

- Kết hợp AI trong trò chuyện
- Cải thiện giao diện người dùng
- Thêm tính năng xác thực và không phân quyền
- Tối ưu hóa hiệu suất
- Triển khai trên cloud
- Thêm các chức năng call, video call, gửi file, ảnh, video
---

## 📝 GHI CHÚ

- Repo tuân thủ đúng cấu trúc đã hướng dẫn trong `INSTRUCTION.md`.
- Đảm bảo test kỹ trước khi submit.

---

## 📚 TÀI LIỆU THAM KHẢO
