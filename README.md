# 🔗 LinkPulse – URL Shortener & Analytics Platform

LinkPulse is a full-stack URL shortening and analytics platform that transforms long URLs into short, shareable links. It provides a simple dashboard to manage shortened URLs, track clicks, and generate downloadable QR codes.

## 🚀 Features

- **URL Shortening:** Convert long URLs into short, shareable links.
- **Dashboard:** View total links, total clicks, and active links.
- **Link Management:** View, search, copy, refresh, and delete shortened URLs.
- **Click Tracking:** Track the number of clicks received by each shortened link.
- **Analytics Dashboard:** View link performance and click statistics.
- **QR Code Generator:** Generate and download QR codes for shortened URLs.
- **MongoDB Integration:** Store and manage URL data in a database.

## 🖥️ Screenshots

### 1. Dashboard
![LinkPulse Dashboard](screenshots/dashboard.png)

### 2. My Links
![LinkPulse My Links](screenshots/links.png)

### 3. Analytics
![LinkPulse Analytics](screenshots/analytics.png)

### 4. QR Code Generator
![LinkPulse QR Codes](screenshots/qr-codes.png)

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- JavaScript
- QRCode.js

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- REST API

**Tools**
- Visual Studio Code
- Git
- GitHub
- Postman

## 📂 Project Structure

```text
LinkPulse/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── screenshots/
│   ├── dashboard.png
│   ├── links.png
│   ├── analytics.png
│   └── qr.png
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Dhanashree0610/LinkPulse.git
cd LinkPulse
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
node server.js
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## 🎯 Project Objective

The main objective of LinkPulse is to simplify URL sharing while providing useful link management and click-tracking capabilities through an interactive web interface.

## 👩‍💻 Developer

**Dhanashree R.**

GitHub: [@Dhanashree0610](https://github.com/Dhanashree0610)

---

⭐ If you find this project useful, consider giving it a star!

**LinkPulse – Shorten. Share. Track.**
