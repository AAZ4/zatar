#!/bin/bash
# =============================================================
#  Zatar – Bildschirme starten (Mac)
#  Doppelklick genügt. Startet den kleinen Webserver und öffnet
#  die vier Bildschirme in Chrome im Vollbild (Kiosk-Modus).
#  Beenden: dieses Terminal-Fenster schließen oder Ctrl+C drücken –
#  dann gehen auch die Bildschirm-Fenster zu.
# =============================================================

# ---------- Einstellungen (hier anpassen) ----------
STIL="teller"        # cloud | olive | burgund | creme | karten (E) | teller (F)
PORT=5500

# Welche Bildschirme starten? (1 = Manakish, 2 = Fatayer & Teller, 3 = Pizza & Getränke, 4 = Videos)
BILDSCHIRME="1 2 3 4"

# Wo jeder Bildschirm liegt: linke obere Ecke in Pixeln (x,y), so wie in
# Systemeinstellungen → Displays angeordnet. Vier Full-HD-Fernseher nebeneinander:
POSITION_1="0,0"
POSITION_2="1920,0"
POSITION_3="3840,0"
POSITION_4="5760,0"

# MODUS="vorschau" öffnet nur die Übersicht aller vier in einem normalen Fenster (zum Ausprobieren am Laptop)
MODUS="${1:-kiosk}"
# ----------------------------------------------------

cd "$(dirname "$0")/.." || exit 1          # Projektordner (eine Ebene über bildschirme/)
PROJEKT="$(pwd)"
PROFILE="$HOME/Library/Application Support/Zatar-Bildschirme"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

echo "Zatar – Bildschirme"
echo "Projekt: $PROJEKT"

# 1) Webserver starten (falls er nicht schon läuft)
SERVER_PID=""
if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Server läuft schon auf Port $PORT."
else
  python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
  SERVER_PID=$!
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    curl -s -o /dev/null "http://localhost:$PORT/bildschirme/screen.html" && break
    sleep 0.5
  done
  if ! curl -s -o /dev/null "http://localhost:$PORT/bildschirme/screen.html"; then
    echo "FEHLER: Der Server ließ sich nicht starten (ist python3 installiert?)."
    read -r -p "Enter zum Schließen …"; exit 1
  fi
  echo "Server gestartet: http://localhost:$PORT"
fi

BASIS="http://localhost:$PORT/bildschirme"
PIDS=()

aufraeumen() {
  echo; echo "Beende …"
  for p in "${PIDS[@]}"; do kill "$p" 2>/dev/null; done
  [ -n "$SERVER_PID" ] && kill "$SERVER_PID" 2>/dev/null
  exit 0
}
trap aufraeumen INT TERM HUP

# 2) Fenster öffnen
if [ "$MODUS" = "vorschau" ] || [ ! -x "$CHROME" ]; then
  [ ! -x "$CHROME" ] && echo "Hinweis: Google Chrome nicht gefunden – öffne die Vorschau im Standard-Browser."
  open "$BASIS/index.html?stil=$STIL"
else
  for NR in $BILDSCHIRME; do
    POS_VAR="POSITION_$NR"; POS="${!POS_VAR:-0,0}"
    # Eigenes Chrome-Profil je Bildschirm, damit jedes Fenster auf seinem Fernseher bleibt
    "$CHROME" \
      --user-data-dir="$PROFILE/bildschirm-$NR" \
      --kiosk --window-position="$POS" \
      --no-first-run --no-default-browser-check --noerrdialogs \
      --disable-session-crashed-bubble --disable-infobars \
      --autoplay-policy=no-user-gesture-required \
      --disable-features=Translate \
      "$BASIS/screen.html?nr=$NR&stil=$STIL" >/dev/null 2>&1 &
    PIDS+=($!)
    echo "Bildschirm $NR geöffnet (Position $POS, Stil $STIL)"
    sleep 1
  done
fi

echo
echo "Läuft. Zum Beenden dieses Fenster schließen oder Ctrl+C drücken."
wait
