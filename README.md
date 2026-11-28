# PeerLearn

PeerLearn is a student-first marketplace for buying, selling, and passing on used
textbooks. Students list the books they no longer need with real photos, and other
students find them by course code, title, or author — keeping textbooks in circulation
and money in students' pockets.

## Features

- **Search & discovery** — browse listings and filter by course code, title, author,
  price, book condition, and distance from you. Sort by price, seller rating, or
  nearest first.
- **Book listings** — sellers upload real photos of their copy (front cover, back
  cover, index pages) along with clear book/course details: title, author, edition,
  ISBN, subject, condition, and price. Books can also be listed for free.
- **Requests & AI matching** — students post a "wanted" request for a book they need.
  When a matching listing appears, the matcher notifies the requester (with optional
  WhatsApp delivery).
- **Marketplace trust** — seller profiles with ratings, buyer reviews, and transaction
  history so students can buy with confidence.
- **Impact tracking** — live stats on books listed, money saved, books circulated, and
  estimated CO2 saved by reusing textbooks instead of buying new.
- **Student accounts** — email/password sign-up and sign-in, student dashboards, and
  customizable avatars.

## Tech stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Supabase](https://supabase.com/) for the database, authentication, file storage
  (book photos and avatars), and edge functions (AI match notifications)
- [Lucide](https://lucide.dev/) icons

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home / landing page |
| `/search` | Search and filter all book listings |
| `/book/:id` | Book detail page with photos, seller info, and request flow |
| `/list` | List a book for sale (with photo upload) |
| `/requests` | Post and manage "wanted" book requests |
| `/impact` | Marketplace-wide sustainability stats |
| `/profile/:id` | Seller profile with ratings and reviews |
| `/dashboard` | Personal dashboard: your listings, requests, and activity |
| `/login`, `/signup` | Authentication |

## Getting started

```bash
npm install
npm run dev
```

The app connects to a Supabase project for data, auth, and storage. Environment
variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are pre-configured in `.env`.

Database schema lives in `supabase/migrations/`; the AI match notifier edge function
lives in `supabase/functions/match-notify/`.

## Project principles

PeerLearn is built student-first:

- **Simple and mobile-friendly** — designed for a phone in one hand between classes.
- **Real photos, honest details** — listings show what the seller actually uploaded;
  no fake stock photos or invented book data.
- **Sustainable by design** — every feature encourages textbooks to be reused rather
  than discarded.
- **Connect buyers and sellers** — search, matching, and notifications exist to
  shorten the path between a student who wants a book and a student who has one.

## License

All rights reserved. This project is not licensed for redistribution.
