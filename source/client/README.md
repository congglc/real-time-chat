# MODULE CLIENT

---

## 🎯 MỤC TIÊU

Client chịu trách nhiệm:
- Gửi yêu cầu đến server
- Hiển thị kết quả cho người dùng
- Cung cấp giao diện tương tác

---

## ⚙️ CÔNG NGHỆ SỬ DỤNG

| Thành phần | Công nghệ |
|------------|-----------|
| Ngôn ngữ | React.js |
| Thư viện chính | Axios |
| Giao thức | HTTP & WebSocket |

---

## 🚀 HƯỚNG DẪN CHẠY

### Cài đặt
```bash
npm install

```

### Tạo file .env và cấu hình cho client (source/client/.env)
```bash
REACT_APP_API_URL=http://localhost:8080/api/v1
REACT_APP_SOCKET_URL=http://localhost:8080
```

### Chạy chương trình
```bash
npm run start
```

### Cấu hình (nếu cần)
- URL: `http://localhost:3000`
- Có thể thay đổi trong file `config.js` hoặc `.env`

---

## 📦 CẤU TRÚC
```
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
```

---

## 📝 GHI CHÚ

- Đảm bảo server đã chạy trước khi khởi động client
- Mặc định kết nối đến `localhost:8080`

## CẤU HÌNH FILE .env
```bash
REACT_APP_API_URL=http://localhost:8080/api/v1
REACT_APP_SOCKET_URL=http://localhost:8080
```