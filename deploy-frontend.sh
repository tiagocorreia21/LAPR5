#!/bin/bash
set -e

echo "============================================"
echo "   🚀 Starting Frontend Deployment (Angular)"
echo "============================================"

# 1. Define Paths
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_PATH="$PROJECT_ROOT/frontend"
SSL_DIR="$FRONTEND_PATH/ssl"
SSL_KEY="$SSL_DIR/key.pem"
SSL_CERT="$SSL_DIR/cert.pem"

# 2. Ensure SSL Exists (Just in case)
if [ ! -f "$SSL_KEY" ]; then
  echo "[INFO] Generating SSL certs..."
  mkdir -p "$SSL_DIR"
  openssl req -x509 -nodes -newkey rsa:2048 -keyout "$SSL_KEY" -out "$SSL_CERT" -days 365 -subj "/CN=$(curl -s ifconfig.me)"
fi

# 3. Stop ONLY the old Frontend (Leave Backend alive)
echo "Stopping old Angular process..."
pkill -f "ng serve" 2>/dev/null || true
# Double check using port 4200
fuser -k 4200/tcp 2>/dev/null || true
echo "[OK] Old Frontend stopped."

# 4. Start New Frontend
echo "Starting Angular..."
cd "$FRONTEND_PATH"

# Install dependencies (in case package.json changed)
echo "Installing dependencies..."
npm install --silent

# Start the server in the background
# Note: We use nohup to ensure it keeps running after SSH disconnects
nohup ng serve \
    --ssl true \
    --ssl-key "$SSL_KEY" \
    --ssl-cert "$SSL_CERT" \
    --host 0.0.0.0 \
    --port 4200 \
    --proxy-config proxy.conf.js \
    --no-hmr \
    --live-reload false > ../frontend.log 2>&1 &

echo "[OK] Frontend deployment triggered."