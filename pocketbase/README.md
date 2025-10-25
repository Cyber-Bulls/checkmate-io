# Pocketbase Setup Instructions

## Local Development

1. **Download Pocketbase**
   - Visit https://pocketbase.io/docs/
   - Download the binary for your operating system
   - Extract and place the `pocketbase` executable in this directory

2. **Start Pocketbase**
   ```bash
   ./pocketbase serve
   ```
   - This will start Pocketbase on http://127.0.0.1:8090
   - Admin UI available at http://127.0.0.1:8090/_/

3. **Import Schema**
   - Open the Admin UI
   - Go to Settings → Import collections
   - Upload the `pb_schema.json` file
   - This will create all necessary collections with proper rules

4. **Create Admin Account**
   - First time running, you'll be prompted to create an admin account
   - Use this to access the admin dashboard

## Collections Overview

- **monitors**: Main monitoring endpoints
- **monitor_checks**: Historical check results
- **alert_channels**: Notification channel configurations
- **status_pages**: Public status page configurations
- **incidents**: Incident tracking

## Environment Variables

Update `.env.local` with your Pocketbase URL:
```
VITE_POCKETBASE_URL=http://127.0.0.1:8090
```

For production, point to your deployed Pocketbase instance.

## Deployment

See the main project README for deployment instructions to Railway, Fly.io, or other platforms.
