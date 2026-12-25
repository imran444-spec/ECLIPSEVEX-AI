#!/data/data/com.termux/files/usr/bin/bash
termux-wake-lock
cd ~/ECLIPSEVEX-AI/fb-agent || exit 1
while true; do node agent.js serve >> agent.log 2>&1; sleep 3; done
