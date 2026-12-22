#!/usr/bin/env bash
# Kullanım (proje klasöründe): bash scripts/paketle.sh isim_soyisim_numara video.mp4 https://github.com/... [video-linki]
set -euo pipefail
[ $# -ge 3 ] || { echo "Kullanım: $0 isim_soyisim_numara video.mp4 github-adresi [video-linki]"; exit 1; }
AD="$1"; VIDEO="$(realpath "$2")"; PROJE="$PWD"; TMP="$(mktemp -d)"
mkdir "$TMP/$AD"
(cd .. && zip -qr "$TMP/$AD/kaynak.zip" "$(basename "$PROJE")" -x '*/node_modules/*' '*/.nuxt/*' '*/.output/*' '*/dist/*' '*/.env')
cp "$VIDEO" "$TMP/$AD/video.${VIDEO##*.}"
printf 'GitHub: %s\nVideo: %s\n' "$3" "${4:-video dosyası bu klasörde}" > "$TMP/$AD/bilgi.txt"
rm -f "$PROJE/../$AD.zip"
(cd "$TMP" && zip -qr "$PROJE/../$AD.zip" "$AD")
rm -rf "$TMP"; echo "Hazır: ../$AD.zip"
