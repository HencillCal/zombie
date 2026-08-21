#!/bin/bash
# ╔══════════════════════════════════════════════════════════════════════╗
# ║              𝗭𝗬𝗡𝗘𝗫-𝗠𝗗  VPS  INSTALLER                             ║
# ║              Owner : LORD EAGLE                                      ║
# ║              GitHub: lordeagle-tech/zynexv2  (PRIVATE)              ║
# ╠══════════════════════════════════════════════════════════════════════╣
# ║  ⚠  This repo is PRIVATE — raw.githubusercontent.com won't work.   ║
# ║                                                                      ║
# ║  CORRECT WAY TO RUN:                                                 ║
# ║                                                                      ║
# ║  Option 1 — Download with your GitHub PAT then run:                 ║
# ║    curl -sSL \                                                       ║
# ║      -H "Authorization: token YOUR_PAT" \                           ║
# ║      -H "Accept: application/vnd.github.v3.raw" \                  ║
# ║      "https://api.github.com/repos/lordeagle-tech/zynexv2/contents/install.sh" \
# ║      -o install.sh && sudo bash install.sh                          ║
# ║                                                                      ║
# ║  Option 2 — Clone first, then run (recommended):                    ║
# ║    git clone https://YOUR_USER:YOUR_PAT@github.com/lordeagle-tech/zynexv2.git
# ║    cd zynexv2 && sudo bash install.sh                               ║
# ╚══════════════════════════════════════════════════════════════════════╝

set -e

# ── Colors ────────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

ok()   { echo -e "${GREEN}[✓]${RESET} $1"; }
info() { echo -e "${CYAN}[i]${RESET} $1"; }
warn() { echo -e "${YELLOW}[!]${RESET} $1"; }
err()  { echo -e "${RED}[✗]${RESET} $1"; exit 1; }
ask()  { echo -e "${BOLD}${CYAN}[?]${RESET} $1"; }

# ── Banner ────────────────────────────────────────────────────────────────────
clear
echo -e "${CYAN}"
echo "  ╔══════════════════════════════════════════════╗"
echo "  ║         𝗭𝗬𝗡𝗘𝗫-𝗠𝗗  VPS  INSTALLER           ║"
echo "  ║         Owner  : LORD EAGLE                  ║"
echo "  ║         Repo   : lordeagle-tech/zynexv2      ║"
echo "  ║         TG     : t.me/Eagle1591              ║"
echo "  ║         Web    : website.lordeagle.tech      ║"
echo "  ╚══════════════════════════════════════════════╝"
echo -e "${RESET}"
echo ""

# ── Root check ────────────────────────────────────────────────────────────────
if [[ $EUID -ne 0 ]]; then
    err "Please run this installer as root: sudo bash install.sh"
fi

# ── Detect OS ─────────────────────────────────────────────────────────────────
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
else
    err "Cannot detect OS. Supported: Ubuntu, Debian, CentOS, Fedora."
fi

info "Detected OS: $OS $VERSION_ID"
echo ""

# ── Collect user inputs ───────────────────────────────────────────────────────
echo -e "${BOLD}━━━ GitHub Credentials (Private Repo) ━━━${RESET}"
ask "Enter your GitHub username:"
read -r GH_USER

ask "Enter your GitHub Personal Access Token (PAT):"
read -rs GH_TOKEN
echo ""

ask "Enter install directory [default: /root/zynex-md]:"
read -r INSTALL_DIR
INSTALL_DIR="${INSTALL_DIR:-/root/zynex-md}"

echo ""
echo -e "${BOLD}━━━ Bot Configuration ━━━${RESET}"
ask "Enter your Telegram BOT_TOKEN:"
read -rs BOT_TOKEN
echo ""

ask "Enter your Telegram OWNER_ID (your Telegram user ID):"
read -r OWNER_ID

ask "Enter bot prefix [default: .]:"
read -r BOT_PREFIX
BOT_PREFIX="${BOT_PREFIX:-.}"

ask "Enter bot name [default: 𝘇𝘆𝗻𝗲𝘅-𝗺𝗱]:"
read -r BOT_NAME
BOT_NAME="${BOT_NAME:-𝘇𝘆𝗻𝗲𝘅-𝗺𝗱}"

ask "Enter owner name [default: 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘]:"
read -r OWNER_NAME
OWNER_NAME="${OWNER_NAME:-𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘}"

echo ""

# ── Install system dependencies ───────────────────────────────────────────────
echo -e "${BOLD}━━━ Installing System Dependencies ━━━${RESET}"

case "$OS" in
    ubuntu|debian)
        apt-get update -qq
        apt-get install -y -qq git curl wget ffmpeg build-essential python3 unzip > /dev/null 2>&1
        ok "System packages installed"
        ;;
    centos|rhel|rocky|almalinux)
        yum install -y -q git curl wget ffmpeg gcc gcc-c++ make python3 unzip > /dev/null 2>&1 || \
        dnf install -y -q git curl wget ffmpeg gcc gcc-c++ make python3 unzip > /dev/null 2>&1
        ok "System packages installed"
        ;;
    fedora)
        dnf install -y -q git curl wget ffmpeg gcc gcc-c++ make python3 unzip > /dev/null 2>&1
        ok "System packages installed"
        ;;
    *)
        warn "Unknown OS '$OS'. Attempting to continue anyway..."
        ;;
esac

# ── Install Node.js 20 ────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━ Installing Node.js 20 ━━━${RESET}"

NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1 || echo "0")
if [ "$NODE_VER" -ge 20 ] 2>/dev/null; then
    ok "Node.js $(node -v) already installed"
else
    info "Installing Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - > /dev/null 2>&1 || \
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash - > /dev/null 2>&1
    
    case "$OS" in
        ubuntu|debian) apt-get install -y -qq nodejs > /dev/null 2>&1 ;;
        *) yum install -y -q nodejs > /dev/null 2>&1 || dnf install -y -q nodejs > /dev/null 2>&1 ;;
    esac
    ok "Node.js $(node -v) installed"
fi

# ── Install PM2 ───────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━ Installing PM2 ━━━${RESET}"
if command -v pm2 &>/dev/null; then
    ok "PM2 already installed"
else
    npm install -g pm2 --silent
    ok "PM2 installed"
fi

# ── Clone repository ──────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━ Cloning ZYNEX-MD Repository ━━━${RESET}"

REPO_URL="https://${GH_USER}:${GH_TOKEN}@github.com/lordeagle-tech/zynexv2.git"

if [ -d "$INSTALL_DIR" ]; then
    warn "Directory $INSTALL_DIR already exists."
    ask "Overwrite it? (y/n):"
    read -r OVERWRITE
    if [[ "$OVERWRITE" =~ ^[Yy]$ ]]; then
        rm -rf "$INSTALL_DIR"
    else
        err "Installation cancelled. Remove $INSTALL_DIR manually and re-run."
    fi
fi

git clone "$REPO_URL" "$INSTALL_DIR" --quiet || err "Failed to clone repo. Check your GitHub username and PAT token."
ok "Repository cloned to $INSTALL_DIR"

# ── Install npm dependencies ──────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━ Installing Bot Dependencies ━━━${RESET}"
cd "$INSTALL_DIR"
npm install --silent || err "npm install failed. Check Node.js version (requires v20+)."
ok "All npm packages installed"

# ── Create required directories ───────────────────────────────────────────────
mkdir -p sessions library/database library/src message_data
ok "Directories created"

# ── Write config.json ─────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━ Writing Configuration ━━━${RESET}"

cat > "$INSTALL_DIR/config.json" <<EOF
{
  "prefix": "${BOT_PREFIX}",
  "public": false,
  "BotName": "${BOT_NAME}",
  "BOT_TOKEN": "${BOT_TOKEN}",
  "OWNER_ID": "${OWNER_ID}"
}
EOF
ok "config.json written"

# ── Write .env ────────────────────────────────────────────────────────────────
cat > "$INSTALL_DIR/.env" <<EOF
BOT_TOKEN=${BOT_TOKEN}
OWNER_ID=${OWNER_ID}
BOT_PREFIX=${BOT_PREFIX}
OWNER_NAME=${OWNER_NAME}
BOT_NAME=${BOT_NAME}
ANTIDELETE=TRUE
EOF
ok ".env written"

# ── Initialize database ───────────────────────────────────────────────────────
if [ ! -f "$INSTALL_DIR/library/database/database.json" ]; then
    echo '{"users":{},"database":{},"chats":{},"game":{},"settings":{}}' \
        > "$INSTALL_DIR/library/database/database.json"
    ok "Database initialized"
fi

if [ ! -f "$INSTALL_DIR/library/database/premium.json" ]; then
    echo '[]' > "$INSTALL_DIR/library/database/premium.json"
    ok "Premium list initialized"
fi

if [ ! -f "$INSTALL_DIR/cUsers.json" ]; then
    echo '{}' > "$INSTALL_DIR/cUsers.json"
    ok "Connected users file initialized"
fi

# ── Start with PM2 ────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━ Starting Bot with PM2 ━━━${RESET}"

pm2 delete zynexte-md 2>/dev/null || true
pm2 start "$INSTALL_DIR/server.js" \
    --name "zynexte-md" \
    --restart-delay 5000 \
    --max-restarts 10 \
    --log "$INSTALL_DIR/logs/bot.log" \
    --merge-logs \
    -- 2>/dev/null || \
pm2 start "$INSTALL_DIR/index.js" \
    --name "zynexte-md" \
    --restart-delay 5000 \
    --max-restarts 10

ok "Bot started with PM2"

# ── Enable PM2 on system boot ─────────────────────────────────────────────────
pm2 save --force > /dev/null 2>&1
pm2 startup 2>/dev/null | tail -1 | bash > /dev/null 2>&1 || true
ok "PM2 auto-start on boot enabled"

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}"
echo "  ╔══════════════════════════════════════════════╗"
echo "  ║           INSTALLATION COMPLETE!             ║"
echo "  ╚══════════════════════════════════════════════╝"
echo -e "${RESET}"
echo -e "  ${GREEN}Install path :${RESET} $INSTALL_DIR"
echo -e "  ${GREEN}Bot name     :${RESET} $BOT_NAME"
echo -e "  ${GREEN}Owner ID     :${RESET} $OWNER_ID"
echo -e "  ${GREEN}Prefix       :${RESET} $BOT_PREFIX"
echo ""
echo -e "  ${BOLD}Useful PM2 commands:${RESET}"
echo -e "  ${CYAN}pm2 logs zynexte-md${RESET}      — View live logs"
echo -e "  ${CYAN}pm2 restart zynexte-md${RESET}   — Restart the bot"
echo -e "  ${CYAN}pm2 stop zynexte-md${RESET}      — Stop the bot"
echo -e "  ${CYAN}pm2 status${RESET}             — Check bot status"
echo ""
echo -e "  ${BOLD}Next step:${RESET} Open Telegram and send ${BOLD}/connect <your_wa_number>${RESET}"
echo -e "  to your bot to link a WhatsApp session."
echo ""
echo -e "  ${CYAN}Support : t.me/Eagle1591 | website.lordeagle.tech${RESET}"
echo ""
