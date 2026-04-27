# 🌿 ReLeaf — Full Stack E-Commerce Web Application

Small Choices, Big Impact

A full-stack eco-friendly e-commerce platform with product browsing, cart, secure checkout, order tracking, and an admin dashboard — built using the MERN stack.

---

## 🛠️ Tech Stack

**Frontend:** React.js, Redux Toolkit, React Router DOM, Axios, Tailwind CSS
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs

---

## ✨ Features

- 🛍️ Browse 30+ eco-friendly products with search, filter & sort
- 🛒 Cart & Wishlist management
- 🔐 JWT-based user authentication (Register / Login / Logout)
- 💳 Multi-step checkout (Address → Payment → Review → Confirm)
- 📦 Order history with visual step-by-step tracking
- 👤 User profile — edit name, email, change password
- ⚙️ Admin dashboard — manage products, orders, and users

---

## 🚀 Setup & Run

### Backend
cd releaf-backend
npm install

Create .env file:
PORT=5000
MONGO_URI=mongodb://localhost:27017/releaf
JWT_SECRET=your_secret_key
NODE_ENV=development

node seeder.js
npm run dev

### Frontend
cd releaf-react
npm install
npm run dev

---

## 👩‍💻 Author

**Varsha T B** — [GitHub](https://github.com/varsha-t-b)

---

## 📄 License
MIT License