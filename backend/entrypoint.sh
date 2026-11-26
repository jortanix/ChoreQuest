#!/bin/sh
set -e

echo "→ Migrations..."
python manage.py migrate --noinput

echo "→ Collecte des fichiers statiques..."
python manage.py collectstatic --noinput

echo "→ Démarrage gunicorn..."
exec gunicorn chorequest_api.wsgi:application \
    --bind 0.0.0.0:8000 \
    --workers "${GUNICORN_WORKERS:-3}" \
    --timeout 60
