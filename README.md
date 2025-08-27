# Traisure - Your Digital Collection Cabinet 💎

Traisure is a modern platform for collectors to upload, manage, and share their prized possessions. Whether you're a seasoned collector or just getting started, Traisure provides everything you need to organize your collection and connect with a community of like-minded enthusiasts.

Our standout feature is our **AI-powered scanning**, which automatically fills in the details of your collectibles from a single picture—making cataloging quick, easy and fun.

---

## 📑 Table of Contents

- [Features](#-features)
- [Supported Categories](#-supported-categories)
- [Tech Stack](#-tech-stack)
- [Database Schema](#-database-schema)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running Locally](#running-locally)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- **Effortless Collection Management**: Add, edit, and organize your items with ease.
- **AI-Powered Scanning**: Upload a picture and let the AI fill in the details for you.
- **Social Networking**: Follow other collectors, share your finds, and build your network.
- **Niche Marketplace**: Buy, sell, and trade collectibles directly within the platform.
- **Multiple Categories**: Support for various collectible types, with more to come!

---

## 📦 Supported Categories

Traisure currently supports the following collectible types:

- Trading Cards
- Vinyl Records
- Books
- Manga
- **Other** (for everything else)

---

## 🛠️ Tech Stack

Traisure is built using modern, scalable technologies:

- **Framework**: [Next.js](https://nextjs.org/) with the App Router
- **Language**: TypeScript
- **Backend & Database**: [Supabase](https://supabase.com/) (authentication, storage, and database)
- **Styling**: Tailwind CSS

---

## 💾 Database Schema

The Traisure database is designed to support complex relationships between users, collections, and collectibles.

### Core Tables

- `usuarios`: User authentication and profile data
- `cartas`, `vinilos`, `libros`, `mangas`, `juguete`, `juego_de_mesa`, `otros`: Individual tables for each collectible category
- `follows`: Tracks user connections and follows
- `feedback`: User-submitted feedback
- `feedback_premium`: Tracks interest in a premium version for market research
- `estadisticas_usuario`: User activity and usage stats

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following:

- [Node.js](https://nodejs.org/) (v18 or later)
- npm or yarn
- A [Supabase](https://supabase.com/) account

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/lufebadeca/triasure-ai.git

## License

Distributed under the MIT License.
