#!/bin/sh
# Genera /etc/nginx/.htpasswd y activa auth_basic solo si hay PREVIEW_USER y PREVIEW_PASSWORD.
set -eu

if [ -n "${PREVIEW_USER:-}" ] && [ -n "${PREVIEW_PASSWORD:-}" ]; then
  hash=$(openssl passwd -apr1 "$PREVIEW_PASSWORD")
  printf '%s:%s\n' "$PREVIEW_USER" "$hash" > /etc/nginx/.htpasswd
  chmod 640 /etc/nginx/.htpasswd
  chown root:nginx /etc/nginx/.htpasswd
  printf 'auth_basic "Revision juridica";\nauth_basic_user_file /etc/nginx/.htpasswd;\n' > /etc/nginx/auth.conf
  echo "15-auth.sh: autenticacion basica activada"
else
  : > /etc/nginx/auth.conf
  echo "15-auth.sh: sin autenticacion (PREVIEW_USER/PREVIEW_PASSWORD no definidas)"
fi
