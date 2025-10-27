# Cloudflare Deployment Guide

## Prerequisites

1. **Cloudflare Account** - Sign up at https://dash.cloudflare.com
2. **Wrangler CLI** - Install globally:
   ```bash
   npm install -g wrangler
   ```
3. **Pocketbase Instance** - Deploy Pocketbase to a hosting provider

## Phase 4: Deploy Frontend to Cloudflare Pages

### Option 1: Deploy via Dashboard (Easiest)

1. Build your project:
   ```bash
   npm run build
   ```

2. Go to Cloudflare Dashboard → Pages → Create a project

3. Connect your Git repository (GitHub/GitLab)

4. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables**:
     - `VITE_POCKETBASE_URL`: Your Pocketbase URL

5. Click "Save and Deploy"

### Option 2: Deploy via Wrangler CLI

1. Authenticate:
   ```bash
   wrangler login
   ```

2. Build and deploy:
   ```bash
   npm run build
   wrangler pages deploy dist --project-name=pulsewatch
   ```

3. Set environment variables:
   ```bash
   wrangler pages secret put VITE_POCKETBASE_URL
   ```

## Phase 5: Deploy Monitor Worker

### 1. Install Dependencies

```bash
npm install -D wrangler
npm install pocketbase
```

### 2. Authenticate Wrangler

```bash
wrangler login
```

### 3. Create Worker

The worker is already configured in `wrangler.toml` and `workers/monitor-checker.ts`

### 4. Deploy Worker

```bash
wrangler deploy
```

### 5. Set Environment Variables

```bash
wrangler secret put POCKETBASE_URL
wrangler secret put POCKETBASE_ADMIN_EMAIL
wrangler secret put POCKETBASE_ADMIN_PASSWORD
```

### 6. Test Worker

```bash
# Manual trigger
curl -X POST https://pulsewatch-monitor.YOUR_ACCOUNT.workers.dev/trigger

# View logs
wrangler tail
```

## Configuration Details

### Cron Schedule

The worker is configured to run every minute in `wrangler.toml`:

```toml
[triggers]
crons = ["*/1 * * * *"]
```

You can modify this to any cron expression:
- `*/5 * * * *` - Every 5 minutes
- `0 * * * *` - Every hour
- `0 0 * * *` - Daily at midnight

### Custom Domain

1. Go to Cloudflare Pages → Your project → Custom domains
2. Click "Set up a custom domain"
3. Enter your domain (e.g., `monitor.yourdomain.com`)
4. Follow DNS configuration instructions

### Environment Variables

Set these in Cloudflare Pages dashboard or via Wrangler:

**Frontend (Pages):**
- `VITE_POCKETBASE_URL` - Your Pocketbase API URL

**Worker:**
- `POCKETBASE_URL` - Your Pocketbase API URL
- `POCKETBASE_ADMIN_EMAIL` - Admin email for authentication
- `POCKETBASE_ADMIN_PASSWORD` - Admin password

## Pocketbase Deployment Options

### Option 1: Railway (Recommended)

1. Create Railway account: https://railway.app
2. Create new project from Docker image
3. Use Pocketbase Docker image or upload binary
4. Configure volume for persistent storage
5. Add custom domain

### Option 2: Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Launch app
fly launch --image pocketbase/pocketbase

# Deploy
fly deploy
```

### Option 3: VPS (DigitalOcean, Linode, Hetzner)

```bash
# Download Pocketbase
wget https://github.com/pocketbase/pocketbase/releases/download/v0.22.0/pocketbase_0.22.0_linux_amd64.zip
unzip pocketbase_0.22.0_linux_amd64.zip

# Run with systemd
sudo nano /etc/systemd/system/pocketbase.service
```

Add:
```ini
[Unit]
Description=Pocketbase
After=network.target

[Service]
Type=simple
User=pocketbase
WorkingDirectory=/opt/pocketbase
ExecStart=/opt/pocketbase/pocketbase serve --http=0.0.0.0:8090
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable pocketbase
sudo systemctl start pocketbase
```

## Monitoring & Logs

### View Worker Logs

```bash
wrangler tail
```

### View Pages Logs

Go to Cloudflare Dashboard → Pages → Your project → Logs

### Monitor Performance

1. Cloudflare Dashboard → Analytics
2. Set up alerts for errors/downtime
3. Monitor worker execution time

## Costs

### Cloudflare Pages
- **Free tier**: 500 builds/month, unlimited requests
- **Paid**: $20/month for unlimited builds

### Cloudflare Workers
- **Free tier**: 100,000 requests/day
- **Paid**: $5/month for 10M requests

### Pocketbase Hosting
- **Railway**: ~$5-10/month
- **Fly.io**: Pay-as-you-go (~$5-10/month)
- **VPS**: $5-20/month depending on provider

**Total estimated cost: $10-40/month**

## Troubleshooting

### Worker not running
```bash
# Check worker status
wrangler status

# View recent errors
wrangler tail
```

### Build fails
- Check Node.js version (16+ required)
- Clear cache: `rm -rf node_modules dist && npm install`
- Check environment variables

### CORS errors
- Ensure Pocketbase CORS settings allow your Cloudflare domain
- Check `pb.authStore` configuration

## Security Best Practices

1. **Use environment variables** for all secrets
2. **Enable HTTPS only** in production
3. **Set up Cloudflare WAF** rules
4. **Enable rate limiting** on worker endpoints
5. **Regular backups** of Pocketbase data
6. **Monitor logs** for suspicious activity

## Next Steps

1. Set up custom domain
2. Configure email alerts (integrate email service)
3. Add monitoring for the monitoring app (meta!)
4. Set up automated backups for Pocketbase
5. Configure CDN caching for static assets
