#!/usr/bin/env bash
# Richtet die GitHub-Secrets fuer den FTP-Deploy ein.
#
#   Aufruf (im Repo-Ordner):
#     ./scripts/setup-secrets.sh            # = production
#     ./scripts/setup-secrets.sh production
#
# Dieses Projekt hat kein Staging, nur "production" (Branch main).
#
# Was das Script macht:
#   1. fragt FTP-Server, -Benutzer, -Passwort und Zielverzeichnis ab
#   2. testet den FTPS-Login (Zertifikat wird geprueft)
#   3. legt das GitHub-Environment an (nur Branch "main" darf deployen)
#   4. speichert alles als Environment-Secrets in GitHub:
#      FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, FTP_SERVER_DIR
#
# Voraussetzungen: gh (angemeldet: gh auth login), curl

set -euo pipefail

# Git Bash (MSYS) wandelt Argumente wie "/mbgesamtwerke.lionify.de/" sonst in Windows-Pfade um.
export MSYS_NO_PATHCONV=1
export MSYS2_ARG_CONV_EXCL='*'

ENV_NAME="${1:-production}"
case "$ENV_NAME" in
  production) BRANCH="main" ;;
  *) echo "Dieses Projekt hat nur 'production' (kein Staging). Aufruf: $0 [production]" >&2; exit 1 ;;
esac

for cmd in gh curl; do
  command -v "$cmd" >/dev/null || { echo "Fehlt: $cmd" >&2; exit 1; }
done
gh auth status >/dev/null 2>&1 || { echo "Bitte zuerst 'gh auth login' ausfuehren." >&2; exit 1; }

REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
echo "== Repo: $REPO  |  Environment: $ENV_NAME  |  Branch: $BRANCH"
echo

# ---------- Eingaben ----------
read -rp "all-inkl Account (z.B. w0123456): " KAS_ACCOUNT
[ -n "$KAS_ACCOUNT" ] || { echo "Account fehlt." >&2; exit 1; }

read -rp "FTP-Server [${KAS_ACCOUNT}.kasserver.com]: " FTP_SERVER
FTP_SERVER="${FTP_SERVER:-${KAS_ACCOUNT}.kasserver.com}"

read -rp "FTP-Benutzer (z.B. f0123456, wie im KAS angezeigt): " FTP_USERNAME
[ -n "$FTP_USERNAME" ] || { echo "FTP-Benutzer fehlt." >&2; exit 1; }

read -rsp "FTP-Passwort (Eingabe unsichtbar): " FTP_PASSWORD; echo
[ -n "$FTP_PASSWORD" ] || { echo "Passwort fehlt." >&2; exit 1; }

echo
echo "Zielverzeichnis, aus Sicht des FTP-Benutzers:"
echo "  - Eigener FTP-Benutzer, der auf /mbgesamtwerke.lionify.de/ beschraenkt ist (empfohlen): ./"
echo "  - Haupt-FTP-Benutzer des Accounts: /mbgesamtwerke.lionify.de/"
read -rp "Zielverzeichnis [./]: " FTP_SERVER_DIR
FTP_SERVER_DIR="${FTP_SERVER_DIR:-./}"
case "$FTP_SERVER_DIR" in */) ;; *) FTP_SERVER_DIR="${FTP_SERVER_DIR}/" ;; esac

# ---------- Verbindungstest (FTPS, Zertifikat wird geprueft) ----------
echo
echo "Teste FTPS-Login auf $FTP_SERVER ..."
NETRC="$(mktemp)"; trap 'rm -f "$NETRC"' EXIT
chmod 600 "$NETRC"
printf 'machine %s login %s password %s\n' "$FTP_SERVER" "$FTP_USERNAME" "$FTP_PASSWORD" > "$NETRC"

TEST_DIR="${FTP_SERVER_DIR#./}"
if ! LISTING="$(curl -sS --ssl-reqd --netrc-file "$NETRC" --list-only \
      --connect-timeout 20 "ftp://${FTP_SERVER}/${TEST_DIR}" 2>&1)"; then
  echo "FTPS-Login fehlgeschlagen:" >&2
  echo "$LISTING" >&2
  echo "Zugangsdaten, Servername und Zielverzeichnis pruefen." >&2
  exit 1
fi
echo "OK: Login per FTPS funktioniert. Inhalt des Zielverzeichnisses:"
printf '%s\n' "${LISTING:-  (leer)}" | sed 's/^/  /'

# ---------- GitHub-Environment ----------
echo
echo "Lege GitHub-Environment '$ENV_NAME' an (nur Branch '$BRANCH' darf deployen) ..."
gh api -X PUT "repos/$REPO/environments/$ENV_NAME" --input - >/dev/null <<JSON
{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
EXISTING="$(gh api "repos/$REPO/environments/$ENV_NAME/deployment-branch-policies" -q '.branch_policies[].name' 2>/dev/null || true)"
if ! grep -qxF "$BRANCH" <<<"$EXISTING"; then
  gh api -X POST "repos/$REPO/environments/$ENV_NAME/deployment-branch-policies" \
    -f name="$BRANCH" -f type=branch >/dev/null
fi

# ---------- Secrets ----------
echo "Speichere Secrets ..."
gh secret set FTP_SERVER     --repo "$REPO" --env "$ENV_NAME" --body "$FTP_SERVER"
gh secret set FTP_USERNAME   --repo "$REPO" --env "$ENV_NAME" --body "$FTP_USERNAME"
printf '%s' "$FTP_PASSWORD" | gh secret set FTP_PASSWORD --repo "$REPO" --env "$ENV_NAME"
gh secret set FTP_SERVER_DIR --repo "$REPO" --env "$ENV_NAME" --body "$FTP_SERVER_DIR"

echo
echo "Fertig: Environment '$ENV_NAME' ist eingerichtet."
echo "Naechster Deploy: Push auf Branch '$BRANCH' oder im Actions-Tab 'Run workflow'."
