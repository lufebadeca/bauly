Bauly – Your Digital Collection Cabinet 💎

Bauly is a modern platform for collectors to upload, manage, and share their prized possessions. Whether you're a seasoned collector or just getting started, Bauly provides everything you need to organize your collection and connect with a community of like-minded enthusiasts.

Our standout feature is our AI-powered scanning, which automatically fills in the details of your collectibles from a single picture—making cataloging quick, easy, and fun.

📑 Table of Contents

Features

Supported Categories

Tech Stack

Database Schema

Getting Started

Prerequisites

Installation

Running Locally

Roadmap

Contributing

License

✨ Features

Effortless Collection Management: Add, edit, and organize your items with ease.

AI-Powered Scanning: Upload a picture and let the AI fill in the details for you.

Social Networking: Follow other collectors, share your finds, and build your network.

Niche Marketplace: Buy, sell, and trade collectibles directly within the platform.

Multiple Categories: Support for various collectible types, with more to come!

📦 Supported Categories

Bauly currently supports the following collectible types:

Trading Cards

Vinyl Records, Cassettes & CDs

Books, Manga & Comics

Toys & Action Figures

Video Games & Consoles

Jewelry & Watches

Fashion & Accessories

Art & Prints

Board Games

VHS, Betamax & Film Media

Other (for everything else)

🛠️ Tech Stack

Bauly is built using modern, scalable technologies:

Framework: Next.js
 with the App Router

Language: TypeScript

Backend & Database: Supabase
 (authentication, storage, and database)

Styling: Tailwind CSS

💾 Database Schema

The Bauly database is designed to support complex relationships between users, collections, and collectibles.

Core Tables

usuarios: User authentication and profile data

trading_cards, vinilos, libros, mangas, comics, juguetes, videojuegos, consolas, joyas, relojes, ropa, arte, prints, juegos_de_mesa, media_retro, otros: Individual tables for each collectible category

follows: Tracks user connections and follows

feedback: User-submitted feedback

feedback_premium: Tracks interest in a premium version for market research

estadisticas_usuario: User activity and usage stats

🚀 Getting Started
Prerequisites

Before you begin, ensure you have the following:

Node.js
 (v18 or later)

npm or yarn

A Supabase
 account

Installation

Clone the repository:

git clone https://github.com/lufebadeca/bauly-ai.git

License

Distributed under the MIT License.
