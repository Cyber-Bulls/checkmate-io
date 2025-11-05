# PulseWatch - Uptime Monitoring Platform

A modern, full-stack uptime monitoring platform built with React, TypeScript, PocketBase, and Cloudflare Workers.

## Features

- 🔍 **Monitor Management** - Create and manage HTTP/HTTPS/Ping monitors
- 📊 **Real-time Dashboard** - View monitor status, uptime, and response times
- 🚨 **Alert Channels** - Email, Slack, Telegram, and webhook notifications
- 📈 **Status Pages** - Public status pages for your services
- ⚙️ **User Settings** - Customizable preferences and notifications
- 🔐 **Authentication** - Secure user authentication with PocketBase

## Project info

**URL**: https://lovable.dev/projects/e187def5-9ff0-409b-a668-49dfb00fadff

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/e187def5-9ff0-409b-a668-49dfb00fadff) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Technologies

### Frontend
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **TanStack Query** - Data fetching and caching
- **React Router** - Client-side routing

### Backend
- **PocketBase** - Open-source backend with realtime database
- **Cloudflare Workers** - Serverless monitoring backend
- **Cloudflare Pages** - Fast, global hosting

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- PocketBase (for local development)

### Local Development

1. **Clone the repository**
   ```sh
   git clone <YOUR_GIT_URL>
   cd <YOUR_PROJECT_NAME>
   ```

2. **Install dependencies**
   ```sh
   npm install
   ```

3. **Set up environment variables**
   ```sh
   cp .env.example .env
   # Edit .env with your PocketBase URL
   ```

4. **Start PocketBase**
   ```sh
   cd pocketbase
   ./pocketbase serve
   # Access admin UI at http://127.0.0.1:8090/_/
   ```

5. **Import database schema**
   - Open PocketBase admin UI
   - Go to Settings > Import collections
   - Import `pocketbase/pb_schema.json`

6. **Start development server**
   ```sh
   npm run dev
   ```

## Demo Account

For testing, you can use the demo account:
- **Email**: demo@demo.com
- **Password**: demo@123

## Database Schema

PocketBase collections:
- `users` - User accounts
- `user_settings` - User preferences and settings
- `monitors` - Monitor configurations
- `check_results` - Historical check results
- `alert_channels` - Notification channel configurations
- `status_pages` - Public status page configurations
- `incidents` - Incident tracking

## Deployment

### Frontend (Cloudflare Pages)
See [README.cloudflare.md](./README.cloudflare.md) for detailed deployment instructions.

### Backend (Cloudflare Workers)
The monitoring worker runs scheduled checks and is deployed alongside the frontend.

## Project Structure

```
├── src/
│   ├── components/       # React components
│   ├── contexts/         # React contexts (Auth)
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and API clients
│   ├── pages/            # Route pages
│   └── types/            # TypeScript types
├── pocketbase/           # PocketBase schema and config
├── workers/              # Cloudflare Workers
└── public/               # Static assets
```

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/e187def5-9ff0-409b-a668-49dfb00fadff) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
