# Chat Simulator - Real-time Chat Application

A modern, real-time chat application built with React, TypeScript, and Supabase. Users can join a shared chat room, send messages instantly, and see live updates from other participants — all powered by Supabase's real-time PostgreSQL subscriptions.

**Live Demo:** [https://local-chat-simulator.netlify.app](https://local-chat-simulator.netlify.app)

---

## Features

- **Real-time Messaging** — Messages appear instantly for all connected users via Supabase real-time subscriptions
- **Persistent Storage** — All messages are stored in a Supabase PostgreSQL database
- **User Sessions** — Simple username-based login persisted in localStorage
- **Optimistic Updates** — Messages appear immediately while being saved to the database
- **Auto-scroll** — Chat automatically scrolls to the newest message
- **Clear Chat** — One-click option to clear the entire chat history
- **Responsive Design** — Fully optimized for mobile and desktop screens
- **Modern UI** — Clean, minimal interface built with Tailwind CSS

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **React 19** | Frontend UI framework |
| **TypeScript** | Type-safe development |
| **Vite** | Build tool and dev server |
| **Tailwind CSS** | Utility-first CSS styling |
| **Supabase** | Backend-as-a-Service (PostgreSQL + Real-time) |
| **Netlify** | Hosting and deployment |

---

## Project Structure

```
local-chat-simulator/
├── components/
│   ├── ChatInterface.tsx    # Main chat UI with real-time Supabase integration
│   ├── MessageItem.tsx      # Individual message bubble component
│   └── UserOnboarding.tsx   # Username entry / login screen
├── lib/
│   └── supabase.ts          # Supabase client initialization
├── App.tsx                  # Root component with auth routing
├── index.tsx                # React entry point
├── index.html               # HTML shell
├── types.ts                 # TypeScript interfaces
├── vite.config.ts           # Vite configuration
├── vite-env.d.ts            # Vite environment type declarations
├── tsconfig.json            # TypeScript configuration
├── netlify.toml             # Netlify deployment configuration
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore rules
└── package.json             # Dependencies and scripts
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher
- A [Supabase](https://supabase.com/) account (free tier works)

### 1. Clone the Repository

```bash
git clone https://github.com/Abhishekpat/local-chat-simulator.git
cd local-chat-simulator
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Go to [supabase.com](https://supabase.com/) and create a new project
2. Navigate to the **SQL Editor** in your Supabase dashboard
3. Run the following SQL to create the `messages` table:

```sql
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable real-time for the messages table
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- Enable Row Level Security (RLS)
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anonymous users (public chat)
CREATE POLICY "Allow all access" ON messages
  FOR ALL
  USING (true)
  WITH CHECK (true);
```

4. Go to **Project Settings > API** in your Supabase dashboard
5. Copy the **Project URL** and **anon/public key**

### 4. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Run the Development Server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### 6. Build for Production

```bash
npm run build
```

The production build will be output to the `dist/` directory.

---

## Deployment

### Deploy to Netlify

1. Push the project to a GitHub repository
2. Go to [netlify.com](https://netlify.com/) and click **"Add new site" > "Import an existing project"**
3. Connect your GitHub account and select this repository
4. Netlify will auto-detect the build settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Add environment variables in **Site settings > Environment variables**:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
6. Deploy the site

### Environment Variables on Netlify

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL (e.g., `https://abc123.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous/public API key |

---

## Supabase Database Schema

### `messages` Table

| Column | Type | Description |
|---|---|---|
| `id` | `TEXT` (PK) | Unique message identifier |
| `sender` | `TEXT` | Username of the message sender |
| `text` | `TEXT` | Message content |
| `timestamp` | `BIGINT` | Unix timestamp (milliseconds) |
| `created_at` | `TIMESTAMPTZ` | Server-side creation timestamp |

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Build the project for production |
| `npm run preview` | Preview the production build locally |

---

## How It Works

1. **User Login** — User enters a username on the onboarding screen. The session is saved in `localStorage`.
2. **Send Message** — When a user sends a message, it is optimistically added to the UI and simultaneously inserted into Supabase.
3. **Real-time Updates** — Supabase's real-time feature pushes new messages to all connected clients via PostgreSQL change events.
4. **Persistence** — All messages are stored in the Supabase PostgreSQL database, so chat history persists across sessions and devices.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

Built with React, Supabase, and Tailwind CSS. Deployed on Netlify.
