FROM python:3.11-slim-bookworm

WORKDIR /app

# Install system dependencies for Scapy
RUN apt-get update && apt-get install -y \
    libpcap-dev \
    iproute2 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

# Set environment variables for database
ENV DATABASE_URL=sqlite:///./app/pi_monitor.db

CMD ["python", "-m", "app.main"]
