<p align="center">
  <img src="assets/banner.png" alt="PeerLearn banner" width="100%">
</p>

<p align="center">
  <img src="assets/logo.png" alt="PeerLearn logo" width="120">
</p>

<h1 align="center">PeerLearn</h1>

<p align="center">
  <b>A student-first marketplace to buy, sell and pass on used textbooks.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white" alt="Supabase">
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#%EF%B8%8F-getting-started">Getting Started</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

## 📖 About

Students list the books they no longer need with real photos, and others find them by course code, title or author. This keeps textbooks in circulation and money in students' pockets.

## ✨ Features

- 🔍 **Search and discovery:** filter by course code, title, author, price, condition and distance. Sort by price, seller rating or nearest first.
- 📚 **Book listings:** real photos (front, back, index pages) with title, author, edition, ISBN, subject, condition and price. Books can also be free.
- 🤖 **Requests and AI matching:** post a "wanted" request and get notified when a match is listed, with optional WhatsApp delivery.
- ⭐ **Marketplace trust:** seller ratings, buyer reviews and transaction history.
- 🌱 **Impact tracking:** books listed and circulated, money saved and estimated CO2 saved.
- 👤 **Student accounts:** email sign-up, personal dashboards and custom avatars.

## 📸 Screenshots

| | | |
|---|---|---|
| ![PeerLearn screenshot 1](assets/peerlearner%20photo.png) | ![PeerLearn screenshot 2](assets/Peer%20learner%201%20photo.png) | ![PeerLearn screenshot 3](assets/Peer%20learner%202%20photo.png) |

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vite, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Supabase (database, auth, storage, edge functions) |
| Icons | Lucide |

## 🗺️ Pages

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/search` | Search and filter listings |
| `/book/:id` | Book details, seller info and request flow |
| `/list` | List a book with photos |
| `/requests` | Post and manage wanted books |
| `/impact` | Sustainability stats |
| `/profile/:id` | Seller profile and reviews |
| `/dashboard` | Your listings, requests and activity |
| `/login`, `/signup` | Authentication |

## ⚙️ Getting Started

**Requirements:** [Node.js](https://nodejs.org) and Git.

```bash
git clone https://github.com/rameest2277/peerlearn.git
cd peerlearn
npm install
npm run dev
```

Then open the address shown in the terminal.

**Environment variables** (in `.env`):

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 📁 Folder Structure

```
peerlearn/
├── assets/                 # banner, logo, screenshots
├── src/                    # React app
├── supabase/
│   ├── migrations/         # database schema
│   └── functions/
│       └── match-notify/   # AI match notifications
├── package.json
└── README.md
```

## 💡 Project Principles

- **Mobile-friendly:** designed for a phone in one hand between classes.
- **Honest listings:** real photos, no stock images or invented book data.
- **Sustainable:** every feature encourages reuse.
- **Connected:** shorten the path between buyer and seller.

## 🚀 Future Improvements

- [ ] In-app chat between buyers and sellers
- [ ] College-wise listing filters
- [ ] ISBN barcode scanning to fill book details

## 🤝 Contributing

1. Fork the repository.
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "Add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a pull request.
