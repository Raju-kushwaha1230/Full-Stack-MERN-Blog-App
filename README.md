# Full Stack MERN Blog App

This is a **MERN (MongoDB, Express.js, React, Node.js)** based blog application where users can:

- Register and login securely
- Create, edit, and delete their own posts
- Like and comment on posts
- Delete their own comments
# Architecture 
![Design](./blog-app-diagram.png)

## 📁 Project Structure

my-blog-app/
├── client/ # React frontend
├── server/ # Node.js + Express backend
├── README.md
├── .gitignore


## 🚀 Features

- 🔐 User Authentication (Login / Signup)
- 📝 Create, Edit, Delete Posts
- 💬 Comment on Posts
- ❤️ Like/Unlike Posts
- ❌ Delete Own Comments
- 👥 Follow and unfollow writers
- 🔔 Notifications for likes, comments, follows, and stories from followed writers
- 🔎 Search stories and writers, then visit profiles to follow them
- ✨ Toast messages for account activity

## 🛠️ Technologies Used

- **Frontend:** React, Axios, React Router DOM, Context API (or Redux)
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication:** JWT (JSON Web Tokens), bcrypt
- **Styling:** CSS / Tailwind / Bootstrap (depending on what you use)

## 📦 Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd react-fullstack
```

### 2. Set up the Server
```
cd server
npm install
```

- Create a .env file inside /server with the following:
```
PORT=5000
MYSQL=your_db_connection_string
JWT_SECRET=your_jwt_secret_key
```

- Start the server:

```npm run dev```


### 3. Set up the Client
```
cd ../client
npm install
npm start
```
The React app runs on http://localhost:3000 and connects to the backend on port 3001.

📸 Screenshots (Optional)
Add screenshots of login, dashboard, creating posts, etc.

## 📸 Screenshots

### 🔐 Login Page
![Login](screenshots/login.png)

### 🔐 Register Page
![Login](screenshots/register.png)

### 📝 Create Post
![Create Post](screenshots/create-post.png)

### ✏️ Edit Post , 💬 Comments Section , ❌ Delete Own Comment
![Edit Post](screenshots/edit-post.png)

### 💬 Home Section
![Comments](screenshots/home.png)

### User Profile 
![Delete Comment](screenshots/profile.png)
