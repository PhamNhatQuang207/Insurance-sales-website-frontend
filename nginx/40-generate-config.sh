#!/bin/sh
set -eu

API_URL_VALUE="${API_URL:-http://localhost:8080}"

cat <<EOF > /usr/share/nginx/html/config.json
{
  "apiUrl": "${API_URL_VALUE}"
}
EOF
