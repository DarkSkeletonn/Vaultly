<div align="center">

# ✦ Vaultly

### *Your personal content vault with AI search*

Save anything from anywhere. Find it later in plain Hinglish.

![React Native](https://img.shields.io/badge/Mobile-React_Native-0EA5E9?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Backend-Node.js_+_Express-339933?style=flat-square&logo=node.js)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite)
![Claude](https://img.shields.io/badge/AI-Claude_API-E84393?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?style=flat-square&logo=android)

[Features](#-features) · [How it works](#-how-it-works) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [API](#-api-reference) · [Roadmap](#-roadmap)

</div>

---

## 🌟 What is Vaultly?

Ever saved an Instagram reel, a Pinterest pin, a screenshot or a YouTube video, and then spent 20 minutes trying to find it?

**Vaultly** puts everything in one place. Share a link to Vaultly from any app, or let it index your gallery, and it organizes everything into folders, tags it with AI, and lets you search in natural language.

> *"red dress wali insta post dhundho"* → Vaultly expands the query with Claude and finds the matching saves.

---

## ✨ Features

### Implemented

| Feature | Description |
|---|---|
| 📤 **Share to Vaultly** | Android share-sheet receiver for text/links and images (native `ShareModule`) |
| 🔗 **Smart link parsing** | Detects Instagram, Pinterest, Reddit and YouTube links and files them into the right folder automatically |
| 🧾 **Real titles from links** | Pulls the actual title/description (YouTube oEmbed, Reddit JSON, Open Graph tags for other sites) |
| 🏷 **AI auto-tagging** | Claude generates 3-6 tags for every shared item in the background |
| 🔍 **AI natural-language search** | Hinglish/English queries are expanded into keywords by Claude, then matched against titles, content, sources and tags |
| 🖼 **Gallery indexing** | Reads photos, videos and PDFs from the device through a native `GalleryModule` |
| 🔤 **On-device OCR** | Text inside screenshots/photos is extracted with Google ML Kit and made searchable |
| 🗂 **Folders** | Default folders (Photos, Videos, Documents) plus auto-created folders per source, with item counts |
| 🛟 **Works without AI** | If no API key is set, tagging and search fall back to simple keyword matching |

### Planned

Cloud sync (Supabase), semantic/vector search (pgvector), auth, collab boards, Vibe Mode, mood boards, weekly digest, iOS. See the [Roadmap](#-roadmap).

---

## 🧠 How it works

```
 Instagram / Pinterest / Reddit / YouTube / Gallery
                      │  share sheet / gallery scan
                      ▼
        ┌────────────────────────────────────────────┐
        │  Android app (React Native + Kotlin)       │
        │  ShareModule · GalleryModule (+ ML Kit OCR)│
        └─────────────────────┬──────────────────────┘
                              │ HTTP (JSON)
                              ▼
        ┌────────────────────────────────────────────┐
        │  Node.js + Express backend                 │
        │  sourceDetector → parsers                  │
        │  metadataService (real titles)             │
        │  aiService (Claude)                        │
        └─────────────────────┬──────────────────────┘
                              ▼
                     SQLite (vaultly.db)
                  items · tags · folders
```

**Saving a shared link**

1. `sourceDetector` figures out the source (Instagram, Pinterest, Reddit, YouTube or unknown).
2. The matching parser extracts the URL, a title and the type (`reel`, `post`, `pin`, `video`, `link`).
3. `metadataService` fetches a real title/description when the parsed title is generic.
4. The item is saved into the source's folder (created if missing). Duplicate links are skipped.
5. In the background, Claude generates tags that are stored in the `tags` table.

**AI search**

1. The query (e.g. *"manali ki photos"*) is sent to `GET /items/ai-search`.
2. Claude turns it into English keywords and synonyms, dropping filler words.
3. The backend searches title, content, source, type and tags for the query plus each keyword, and returns the merged, de-duplicated results.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native 0.85 (bare workflow), TypeScript |
| Navigation | React Navigation v7 (bottom tabs + native stack) |
| Native (Android) | Kotlin modules: `GalleryModule`, `ShareModule` |
| OCR | Google ML Kit Text Recognition (on-device) |
| Backend | Node.js, Express 5 |
| Database | SQLite via `better-sqlite3` |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`), default model `claude-haiku-5-5` |

---

## 📁 Project Structure

```
Vaultly/
├── backend/
│   ├── server.js
│   ├── database/
│   │   ├── connection.js          # SQLite connection
│   │   ├── initDatabase.js        # creates tables, seeds default folders
│   │   ├── itemRepository.js
│   │   ├── folderRepository.js
│   │   └── tagRepository.js
│   ├── routes/
│   │   ├── itemRoutes.js          # save, share, index, search, ai-search
│   │   ├── folderRoutes.js
│   │   └── tagRoutes.js
│   └── services/
│       ├── aiService.js           # Claude tagging + query expansion
│       ├── metadataService.js     # title/description from links
│       ├── sourceDetector.js
│       ├── shareParser.js
│       ├── tagService.js          # keyword-tag fallback
│       └── parsers/               # instagram, pinterest, reddit, youtube
├── mobile/
│   ├── App.tsx                    # tabs + stack navigation
│   ├── src/
│   │   ├── config.ts              # API_URL
│   │   └── screens/               # Home, Folder, Search, AI, Settings, ImagePreview
│   └── android/app/src/main/java/com/vaultlyapp/
│       ├── GalleryModule.kt       # images, videos, PDFs, OCR
│       ├── ShareModule.kt         # share-sheet → JS event
│       └── MainActivity.kt        # receives ACTION_SEND intents
└── database/                      # vaultly.db is created here at runtime
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22.11+ (required by the React Native 0.85 toolchain)
- Android Studio with an emulator or a physical Android device
- An [Anthropic API key](https://console.anthropic.com) (optional, AI features fall back to keyword matching without it)

### 1. Clone

```bash
git clone https://github.com/DarkSkeletonn/Vaultly.git
cd Vaultly
```

### 2. Backend

```bash
cd backend
cp .env.example .env        # then add your ANTHROPIC_API_KEY
npm install
npm run dev                 # http://localhost:3000
```

`backend/.env`:
```env
PORT=3000
ANTHROPIC_API_KEY=sk-ant-your-key-here
# optional: CLAUDE_MODEL=claude-haiku-5-5
```

The SQLite file is created automatically at `database/vaultly.db`. The API key stays on the server only and is never shipped inside the mobile app.

### 3. Mobile app

```bash
cd mobile
npm install
npm run android
```

The emulator reaches your laptop at `http://10.0.2.2:3000`, which is the default in `mobile/src/config.ts`. On a **physical device**, change `API_URL` to your laptop's local IP (for example `http://192.168.1.5:3000`) and keep both on the same Wi-Fi.

### 4. Try it

```bash
# Save a shared link
curl -X POST http://localhost:3000/items/share \
  -H "Content-Type: application/json" \
  -d '{"sharedText":"@fashion.diaries red dress outfit reel https://www.instagram.com/reel/xyz/"}'

# Search in Hinglish
curl "http://localhost:3000/items/ai-search?q=red%20dress%20wali%20insta%20post"
```

---

## 🔌 API Reference

Base URL: `http://localhost:3000`

### Items

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/items` | All items, newest first |
| `POST` | `/items` | Create an item: `{ title, source, type, content, folderId }` |
| `PUT` | `/items/:id` | Update `{ title, source, type, content }` |
| `DELETE` | `/items/:id` | Delete an item |
| `POST` | `/items/share` | Save shared text/link: `{ sharedText }`. Detects the source, files it into a folder, generates AI tags |
| `POST` | `/items/index` | Index a gallery file: `{ title, path, type, content, folderId }` (`content` = OCR text) |
| `GET` | `/items/search?q=` | Plain keyword search over title, content, source, type and tags |
| `GET` | `/items/ai-search?q=` | Claude-expanded natural-language search |

`GET /items/ai-search?q=red dress wali insta post`
```json
{
  "keywords": ["red dress", "dress", "outfit", "fashion", "instagram"],
  "results": [
    { "id": 1, "title": "fashion.diaries", "source": "Instagram", "type": "reel",
      "content": "https://www.instagram.com/reel/xyz/", "folder_id": 4 }
  ]
}
```

### Folders

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/folders` | List folders |
| `POST` | `/folders` | Create a folder: `{ name }` |
| `GET` | `/folders/stats` | Folders with item counts |
| `GET` | `/folders/:id/items` | Items inside a folder |

### Tags

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/tags` | Add a tag: `{ itemId, tag }` |
| `GET` | `/tags/:itemId` | Tags of an item |

### Database schema

```sql
items   (id, title, source, type, content, path UNIQUE, folder_id, created_at)
tags    (id, item_id, tag)
folders (id, name UNIQUE, created_at)
```

---

## 🗺 Roadmap

- [x] Node.js + Express backend with SQLite
- [x] Folders, items and tags APIs
- [x] Source detection + parsers (Instagram, Pinterest, Reddit, YouTube)
- [x] Link metadata fetching (real titles/descriptions)
- [x] Claude auto-tagging
- [x] Claude natural-language search (Hinglish supported)
- [x] Android gallery indexing (photos, videos, PDFs)
- [x] On-device OCR for screenshots and photos
- [x] AI search screen connected to the backend
- [ ] Connect the share-sheet event to `/items/share` in the app UI
- [ ] Settings screen
- [ ] Semantic search with embeddings (sqlite-vec or pgvector)
- [ ] Supabase cloud sync + Google sign-in
- [ ] Collab boards (shared vaults)
- [ ] Vibe Mode and auto mood boards
- [ ] Weekly digest notification
- [ ] Deploy backend (Railway)
- [ ] iOS support
- [ ] Play Store launch

---

## 🔒 Notes

- Android only for now (uses `READ_MEDIA_IMAGES` / `READ_MEDIA_VIDEO` and the Android share sheet).
- The backend currently has no authentication and is meant for local development. Add auth before exposing it publicly.
- Never put your Anthropic API key in the mobile app; keep it in `backend/.env`.

---

## 🔗 More AI Projects

Other AI-based projects by the same author:

| Project | Link |
|---|---|
| **INSIGHT** | [github.com/jhingalala-a/INSIGHT](https://github.com/jhingalala-a/INSIGHT) |
| **PixelForge** | [github.com/jhingalala-a/PixelForge](https://github.com/jhingalala-a/PixelForge) |

---

## 🤝 Contributing

Pull requests are welcome. For major changes, open an issue first.

```bash
git checkout -b feature/your-feature-name
git commit -m "feat: add your feature"
git push origin feature/your-feature-name
```

---

## 📄 License

MIT © [Akanksha](https://github.com/DarkSkeletonn) · IIT Mandi · 2026

<div align="center">
Made with ♥ at IIT Mandi
</div>

