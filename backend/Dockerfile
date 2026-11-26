# Backend Django de ChoreQuest — image de production
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Dépendances système minimales (psycopg binaire pré-compilé inclus dans requirements)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Utilisateur non-root
RUN useradd -m appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

# Gunicorn : 3 workers, port 8000 (njinx/Caddy en frontal gère le HTTPS)
ENTRYPOINT ["sh", "/app/entrypoint.sh"]
