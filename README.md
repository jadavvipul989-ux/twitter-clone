
# Twitter/X Clone – MERN Stack

A full-featured Twitter clone built with MongoDB, Express, React, and Node.js.

## 🗂 Project Structure

```
twitter-clone/
├── server/                     # Backend (Node.js + Express)
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── cloudinary.js       # Cloudinary + Multer setup
│   ├── models/
│   │   ├── User.js             # User Mongoose schema
│   │   └── Tweet.js            # Tweet + Comment Mongoose schema
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, CompleteProfile
│   │   ├── tweetController.js  # CRUD, Like, Retweet, Comment
│   │   └── userController.js   # Profile, Follow, Search
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tweets.js
│   │   └── users.js
│   ├── middleware/
│   │   └── auth.js             # JWT protect middleware
│   ├── index.js                # Express + Socket.io server
│   ├── package.json
│   └── .env.example
│
└── client/                     # Frontend (React + Tailwind CSS)
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.jsx  # JWT auth state
    │   │   └── SocketContext.jsx# Socket.io + notifications
    │   ├── components/
    │   │   ├── Sidebar.jsx      # Left nav sidebar
    │   │   ├── Feed.jsx         # Main tweet feed
    │   │   ├── TweetBox.jsx     # Compose tweet
    │   │   ├── TweetCard.jsx    # Single tweet with actions
    │   │   ├── RightSidebar.jsx # Search, Trends, Who to Follow
    │   │   └── EditProfileModal.jsx
    │   ├── pages/
    │   │   ├── Home.jsx         # Three-column layout
    │   │   ├── Profile.jsx      # User profile page
    │   │   └── Auth.jsx         # Login / Register / Complete Profile
    │   ├── data/
    │   │   └── mockData.js      # Placeholder tweets & trends
    │   ├── App.jsx
    │   └── index.js
    ├── tailwind.config.js
    └── package.json
```

## 🚀 Getting Started

### 1. Clone & Install

```bash
# Server
cd server
npm install
cp .env.example .env
# Fill in your MONGO_URI, JWT_SECRET, and Cloudinary credentials in .env

# Client
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/twitter-clone
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> **Cloudinary**: Free account at [cloudinary.com](https://cloudinary.com). Get credentials from Dashboard.  
> **MongoDB**: Use local MongoDB or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier.

### 3. Run

```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm start
```

App runs at **http://localhost:3000**

---

## 🏗 Key Technical Decisions

### Mongoose Schemas

**User**: `username`, `name`, `email`, `password` (bcrypt), `bio`, `birthDate`, `location`, `profileImage` (Cloudinary URL), `followers[]`, `following[]`, `isVerified`, `profileCompleted`

**Tweet**: `user` (ref), `text`, `image`, `likes[]`, `retweets[]`, `comments[]` (embedded subdocs with `user` ref + `text`), `isRetweet`, `originalTweet` (ref)

### Auth Flow
1. Register → JWT issued → redirect to **Complete Profile** step (bio, birthDate, profileImage)
2. Login → JWT stored in `localStorage` → injected into `axios` defaults via `AuthContext`
3. Protected routes use `<ProtectedRoute>` wrapper

### Real-time (Socket.io)
- On login, client joins a room named after their userId
- New tweets emit to all follower rooms (`newTweet`)
- Likes/comments emit to the tweet author's room
- Notifications tracked in `SocketContext` and shown on the bell icon

### Image Uploads
- `multer-storage-cloudinary` pipes files directly to Cloudinary
- Returns a permanent URL stored in MongoDB
- Fallback: `ui-avatars.com` generates initials-based avatars

---

## ✨ Features

- [x] JWT Authentication (register/login)
- [x] Post-signup profile completion (bio, birthDate, photo)
- [x] Create tweets with text + image
- [x] Like, Retweet, Comment on tweets
- [x] Delete own tweets
- [x] Three-column Twitter-dark UI layout
- [x] User profile pages with follow/unfollow
- [x] Edit profile modal
- [x] Real-time notifications via Socket.io
- [x] User search in right sidebar
- [x] Trending topics sidebar
- [x] "Who to follow" suggestions
- [x] Mock placeholder data for demo
- [x] MVC architecture on backend
- [x] Responsive design (sidebar collapses on mobile)
