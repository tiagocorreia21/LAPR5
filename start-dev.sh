set -e

echo ""
echo "============================================"
echo "  Starting Backend and Frontend Servers"
echo "============================================"
echo ""

########################################
# Correct Project Root
########################################
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"

BACKEND_PATH="$PROJECT_ROOT/backend/WebApi"
FRONTEND_PATH="$PROJECT_ROOT/frontend"

SSL_DIR="$FRONTEND_PATH/ssl"
SSL_KEY="$SSL_DIR/key.pem"
SSL_CERT="$SSL_DIR/cert.pem"


########################################
# Create SSL Certificates if Missing
########################################
echo "Checking SSL certificates..."

if [ ! -f "$SSL_KEY" ] || [ ! -f "$SSL_CERT" ]; then
  echo "[INFO] SSL certificates not found. Creating new self-signed certs..."

  mkdir -p "$SSL_DIR"

  openssl req -x509 -nodes -newkey rsa:2048 \
    -keyout "$SSL_KEY" \
    -out "$SSL_CERT" \
    -days 365 \
    -subj "/CN=$(curl -s ifconfig.me)"

  echo "[OK] Certificates created at:"
  echo "   $SSL_KEY"
  echo "   $SSL_CERT"
else
  echo "[OK] SSL certificates already exist."
fi


########################################
# Kill Old Processes
########################################
echo "Killing old processes..."

pkill -f "dotnet run" 2>/dev/null || true
pkill -f "ng serve" 2>/dev/null || true
pkill -f "node" 2>/dev/null || true
pkill -f "npm" 2>/dev/null || true

echo "[OK] Processes cleared."


########################################
# Start Backend
########################################
echo "Starting Backend..."

(
  cd "$BACKEND_PATH"
  export ASPNETCORE_ENVIRONMENT=Development
  dotnet run --urls "http://0.0.0.0:8080"
) &

echo "[OK] Backend started."
sleep 5


########################################
# Start Frontend
########################################
echo "Starting Angular Frontend (HTTPS)..."

(
  cd "$FRONTEND_PATH"

ng serve \
    --ssl true \
    --ssl-key "$SSL_KEY" \
    --ssl-cert "$SSL_CERT" \
    --host 0.0.0.0 \
    --port 4200 \
    --proxy-config proxy.conf.js \
    --no-hmr \
    --live-reload false
) &

echo "[OK] Frontend started."


########################################
# Info
########################################
PUBLIC_IP=$(curl -s ifconfig.me)

echo ""
echo "============================================"
echo "  Servers Running"
echo "============================================"
echo "Backend (HTTP):   http://$PUBLIC_IP:8080"
echo "Frontend (HTTPS): https://$PUBLIC_IP:4200"
echo "============================================"
echo ""
