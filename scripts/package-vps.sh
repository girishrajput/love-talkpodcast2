#!/usr/bin/env bash
# Bash Packaging Script for Linux / WSL / macOS
# Usage: bash scripts/package-vps.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="${ROOT_DIR}/deploy"
ZIP_PATH="${DEPLOY_DIR}/lovetalkpodcast-vps.zip"
STAGING="${DEPLOY_DIR}/staging-vps"

echo "========================================="
echo "  Packaging Love Talk Podcast for VPS    "
echo "========================================="

mkdir -p "${DEPLOY_DIR}"
rm -rf "${STAGING}"
mkdir -p "${STAGING}"

# 1. Folders to copy
FOLDERS=(app config database public resources routes scripts src)
for f in "${FOLDERS[@]}"; do
  if [ -d "${ROOT_DIR}/${f}" ]; then
    echo "-> Copying ${f}..."
    cp -r "${ROOT_DIR}/${f}" "${STAGING}/${f}"
  fi
done

# 2. Clean bootstrap setup
mkdir -p "${STAGING}/bootstrap/cache"
cp "${ROOT_DIR}/bootstrap/app.php" "${STAGING}/bootstrap/app.php"
[ -f "${ROOT_DIR}/bootstrap/providers.php" ] && cp "${ROOT_DIR}/bootstrap/providers.php" "${STAGING}/bootstrap/providers.php"
echo "*\n!.gitignore" > "${STAGING}/bootstrap/cache/.gitignore"

# 3. Clean storage directory hierarchy
STORAGE_DIRS=(
  "storage/app/public"
  "storage/framework/cache/data"
  "storage/framework/sessions"
  "storage/framework/views"
  "storage/logs"
)
for sd in "${STORAGE_DIRS[@]}"; do
  mkdir -p "${STAGING}/${sd}"
  touch "${STAGING}/${sd}/.gitkeep"
done

# 4. Root files
FILES=(
  artisan
  composer.json
  composer.lock
  package.json
  package-lock.json
  ecosystem.config.js
  next.config.js
  next-env.d.ts
  tsconfig.json
  tailwind.config.js
  postcss.config.js
  vite.config.ts
  .env.example
  .env.production.example
  .gitignore
)
for f in "${FILES[@]}"; do
  if [ -f "${ROOT_DIR}/${f}" ]; then
    echo "-> Copying ${f}..."
    cp "${ROOT_DIR}/${f}" "${STAGING}/${f}"
  fi
done

# 5. Compress
rm -f "${ZIP_PATH}"
echo "-> Creating lovetalkpodcast-vps.zip..."
(cd "${STAGING}" && zip -r -q "${ZIP_PATH}" . -x "*.git*" "*.DS_Store*")
rm -rf "${STAGING}"

echo "========================================="
echo " Bundle created at: ${ZIP_PATH}"
echo "========================================="
