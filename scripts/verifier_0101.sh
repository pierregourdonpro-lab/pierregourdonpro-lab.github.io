#!/bin/sh
# Avant de fusionner claude/prix-01-01 : aucun lien de paiement ne doit rester à remplacer.
cd "$(dirname "$0")/.." && ! grep -rnE 'LIEN_(ACC|PILOTAGE|PROTOCOLE)_' --include=*.html . && echo "OK : tous les liens sont posés"
