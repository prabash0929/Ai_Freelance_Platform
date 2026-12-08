# 🤖 AI Freelance Platform 💼

> **Connecting visionary clients with top-tier freelance talent through an intelligent, modern marketplace.** ✨

A full-stack web application designed to streamline the freelancing experience. Built with a clean, responsive Vanilla JS frontend, a fast Node.js & Express REST API backend, and a structured relational SQL database featuring custom programmability logic.

---

## 🌟 Key Features

* 🎯 **Smart Marketplace Experience:** Seamless interface for browsing projects, managing profiles, and connecting clients with freelancers.
* ⚡ **Fast & Lightweight Frontend:** Crafted with pure HTML5, modern CSS3, and Vanilla JavaScript (`app.js`) for snappy performance without heavy framework bloat.
* 🔌 **Robust RESTful API:** Powered by Node.js and Express.js for reliable client-server communication.
* 🗄️ **Advanced SQL Architecture:** Well-structured relational database complete with schema definitions, seed data, and stored procedures/triggers (`03_programmability.sql`).
* 🔒 **Secure Configuration:** Environment-driven setup using `.env` to keep sensitive credentials safe.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **🎨 Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **⚙️ Backend** | Node.js, Express.js |
| **🗄️ Database** | SQL (Schema, Seed & Programmability Scripts) |
| **🔧 Tools** | Git, npm, dotenv, Nodemon |

---

## 📂 Project Structure

```text
ai_freelance_platform/
├── 🎨 client/                  # Frontend UI (index.html, styles.css, app.js)
├── 🗄️ database/                # SQL scripts (schema, seed data & stored logic)
│   ├── 01_schema.sql
│   ├── 02_seed.sql
│   └── 03_programmability.sql
├── ⚙️ server/                  # Backend Express server & DB connection
│   ├── config/db.js
│   ├── app.js
│   └── .env.example
└── 📖 README.md