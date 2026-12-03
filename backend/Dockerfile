# Small official Python base image.
FROM python:3.12-slim

# Don't write .pyc files; send logs straight out so docker logs shows them.
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install dependencies FIRST, as their own layer. Docker caches this layer, so
# editing application code does not reinstall packages on every rebuild.
COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt -r requirements-dev.txt

# Then copy the application code.
COPY . .

# COPY does not reliably carry the executable bit from a Windows checkout, so
# set it here rather than depending on the host's file mode.
RUN chmod +x /app/start-api.sh /app/start-worker.sh

EXPOSE 8000

# Migrates, then serves on $PORT (8000 when the platform does not set one).
# Compose overrides this with --reload for development.
CMD ["/app/start-api.sh"]
