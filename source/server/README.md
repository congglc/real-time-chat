# MODULE SERVER

---

## 🎯 MỤC TIÊU

Server chịu trách nhiệm:
- Tiếp nhận yêu cầu từ client
- Xử lý dữ liệu/tính toán
- Trả kết quả cho client

---

## ⚙️ CÔNG NGHỆ SỬ DỤNG

| Thành phần | Công nghệ |
|------------|-----------|
| Ngôn ngữ | Node.js + TypeScript |
| Framework | Express |
| Database | MongoDB |

---

## 🚀 HƯỚNG DẪN CHẠY

### Cài đặt
```bash
npm install
```

### Tạo file .env và cấu hình cho server (source/server/.env)
```bash
PORT=8080

MONGO_URI=mongodb+srv://pduc96421:Ducno96421@cluster0.fhph4.mongodb.net/ltm
JWT_SECRET=Ducno96421

CLOUDINARY_CLOUD_NAME = dzshfubel
CLOUDINARY_API_KEY= 756695726913226
CLOUDINARY_API_SECRET= ROJ9deD5nuhvdu1GHG7VtnE28fY

CORS_ORIGIN=http://localhost:3000
```

### Khởi động server
```bash
npm run start
```

Server chạy tại: `http://localhost:8080`

---

## 🔗 API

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

## 📦 CẤU TRÚC
```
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
```

---

## 📝 GHI CHÚ

- Port mặc định: **8080**
- Có thể thay đổi trong file `.env` hoặc config

### CẤU HÌNH FILE .env
```bash
PORT=8080

MONGO_URI=mongodb+srv://pduc96421:Ducno96421@cluster0.fhph4.mongodb.net/ltm
JWT_SECRET=Ducno96421

CLOUDINARY_CLOUD_NAME = dzshfubel
CLOUDINARY_API_KEY= 756695726913226
CLOUDINARY_API_SECRET= ROJ9deD5nuhvdu1GHG7VtnE28fY

CORS_ORIGIN=http://localhost:3000
```