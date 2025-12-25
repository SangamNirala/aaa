# Deployment Guide

## Prerequisites

- Node.js 20+ installed
- MongoDB instance (local or Atlas)
- Google Gemini API key
- Domain name (for production)

---

## Local Development

### 1. Clone and Install
```bash
git clone <repository-url>
cd adaptlearn-backend
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/adaptlearn
GEMINI_API_KEY=your_gemini_api_key
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3001
LOG_LEVEL=debug
```

### 3. Start MongoDB
```bash
# Local MongoDB
mongod

# Or use MongoDB Atlas connection string
```

### 4. Run Development Server
```bash
npm run dev
```

Server runs on http://localhost:3000

---

## Production Deployment

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, etc.)

#### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Install MongoDB (optional if using Atlas)
# Follow: https://docs.mongodb.com/manual/installation/
```

#### 2. Deploy Application
```bash
# Clone repository
git clone <repository-url>
cd adaptlearn-backend

# Install dependencies
npm install

# Build TypeScript
npm run build

# Create production .env
nano .env
```

Production `.env`:
```env
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/adaptlearn
GEMINI_API_KEY=your_production_key
ALLOWED_ORIGINS=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
```

#### 3. Start with PM2
```bash
# Start application
pm2 start dist/index.js --name adaptlearn

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

#### 4. Setup Nginx Reverse Proxy
```bash
sudo apt install nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/adaptlearn
```

Nginx config:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/adaptlearn /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. Setup SSL with Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

#### 6. Monitoring
```bash
# View logs
pm2 logs adaptlearn

# Monitor resources
pm2 monit

# Restart application
pm2 restart adaptlearn

# View status
pm2 status
```

---

### Option 2: Docker Deployment

#### 1. Create Dockerfile
```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source
COPY . .

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/index.js"]
```

#### 2. Create docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - MONGODB_URI=mongodb://mongo:27017/adaptlearn
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - ALLOWED_ORIGINS=${ALLOWED_ORIGINS}
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

#### 3. Deploy
```bash
# Create .env file
echo "GEMINI_API_KEY=your_key" > .env
echo "ALLOWED_ORIGINS=https://yourdomain.com" >> .env

# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

### Option 3: Heroku

#### 1. Prepare Application
```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create adaptlearn-api
```

#### 2. Add Procfile
```
web: node dist/index.js
```

#### 3. Configure
```bash
# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set GEMINI_API_KEY=your_key
heroku config:set ALLOWED_ORIGINS=https://yourfrontend.com

# Add buildpack for TypeScript
heroku buildpacks:add heroku/nodejs
```

#### 4. Deploy
```bash
git push heroku main

# View logs
heroku logs --tail

# Scale
heroku ps:scale web=1
```

---

### Option 4: Vercel/Railway/Render

These platforms support Node.js deployments with minimal configuration.

#### Railway
1. Connect GitHub repository
2. Add environment variables in dashboard
3. Railway auto-detects Node.js and deploys

#### Render
1. Create new Web Service
2. Connect repository
3. Build command: `npm install && npm run build`
4. Start command: `node dist/index.js`
5. Add environment variables

---

## MongoDB Setup

### Option 1: MongoDB Atlas (Recommended)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Add database user
4. Whitelist IP addresses (0.0.0.0/0 for any IP)
5. Get connection string
6. Update MONGODB_URI in .env

### Option 2: Self-Hosted MongoDB

```bash
# Install MongoDB
sudo apt install mongodb

# Start service
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Create database and user
mongo
> use adaptlearn
> db.createUser({
    user: "adaptlearn",
    pwd: "secure_password",
    roles: ["readWrite"]
  })
```

---

## Environment Variables

### Required
- `GEMINI_API_KEY`: Get from https://makersuite.google.com/app/apikey
- `MONGODB_URI`: MongoDB connection string

### Optional
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `ALLOWED_ORIGINS`: CORS origins (comma-separated)
- `RATE_LIMIT_WINDOW_MS`: Rate limit window (default: 60000)
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window (default: 100)
- `LOG_LEVEL`: Logging level (debug/info/warn/error)

---

## Health Checks

Setup monitoring to check:
```bash
curl https://api.yourdomain.com/api/health
```

Expected response:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "database": "connected"
  }
}
```

---

## Backup Strategy

### MongoDB Backups

#### Automated with mongodump
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mongodb"

mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/$DATE"

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} +
```

Add to crontab:
```bash
# Daily backup at 2 AM
0 2 * * * /path/to/backup.sh
```

#### MongoDB Atlas Backups
- Automatic backups enabled by default
- Configure retention in Atlas dashboard

---

## Scaling

### Horizontal Scaling

1. **Load Balancer**: Use Nginx or cloud load balancer
2. **Multiple Instances**: Run multiple app instances
3. **Session Affinity**: Not required (stateless API)

### Vertical Scaling

Increase server resources:
- CPU: 2+ cores recommended
- RAM: 2GB minimum, 4GB+ for production
- Storage: 20GB+ for logs and MongoDB

### Database Scaling

- **MongoDB Atlas**: Auto-scaling available
- **Indexes**: Already configured in models
- **Connection Pooling**: Mongoose handles automatically

---

## Monitoring

### Application Monitoring

#### PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

#### External Services
- **Datadog**: Application performance monitoring
- **New Relic**: Full-stack monitoring
- **Sentry**: Error tracking

### Log Management

#### Winston Logs
Logs are written to console in JSON format. Configure log aggregation:

- **Papertrail**: Cloud log management
- **Loggly**: Log analysis
- **ELK Stack**: Self-hosted solution

---

## Security Checklist

✅ Use HTTPS in production
✅ Set NODE_ENV=production
✅ Keep dependencies updated
✅ Use strong MongoDB passwords
✅ Whitelist MongoDB IPs
✅ Enable rate limiting
✅ Validate all inputs
✅ Use helmet for security headers
✅ Keep API keys in environment variables
✅ Regular security audits: `npm audit`

---

## Troubleshooting

### Application won't start
```bash
# Check logs
pm2 logs adaptlearn

# Common issues:
# - Missing environment variables
# - MongoDB connection failed
# - Port already in use
```

### MongoDB connection issues
```bash
# Test connection
mongo "$MONGODB_URI"

# Check firewall
sudo ufw status

# Check MongoDB service
sudo systemctl status mongodb
```

### High memory usage
```bash
# Check Node.js memory
pm2 monit

# Increase memory limit if needed
pm2 start dist/index.js --name adaptlearn --max-memory-restart 1G
```

### Rate limit issues
```bash
# Adjust in .env
RATE_LIMIT_MAX_REQUESTS=200

# Restart
pm2 restart adaptlearn
```

---

## Updates and Maintenance

### Deploying Updates
```bash
# Pull latest code
git pull

# Install dependencies
npm install

# Rebuild
npm run build

# Restart
pm2 restart adaptlearn
```

### Database Migrations
Currently no migrations needed. For future schema changes:
1. Test migration script locally
2. Backup production database
3. Run migration
4. Verify data integrity

---

## Support

For issues:
1. Check logs: `pm2 logs`
2. Verify environment variables
3. Test health endpoint
4. Check MongoDB connection
5. Review error messages in logs
