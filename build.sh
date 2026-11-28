#!/usr/bin/env bash
# Menyusun situs untuk Cloudflare Pages ke folder dist/
#   /               -> halaman usaha (folder situs/)
#   /shodiq-febi/   -> undangan Shodiq & Febi (file di akar repo)
set -euo pipefail
rm -rf dist
mkdir -p dist/shodiq-febi
cp -r situs/. dist/
cp ./*.html ./*.jpg ./*.mp3 dist/shodiq-febi/
echo "Selesai: $(find dist -type f | wc -l) file di dist/"
