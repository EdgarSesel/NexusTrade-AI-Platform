# 1. Base Image (Lightweight Python)
FROM python:3.11-slim

# 2. Optimization flags
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# 3. Work Directory
WORKDIR /app

# 4. Install System Dependencies (Needed for building some python libs)
RUN apt-get update && apt-get install -y \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# 5. Install Python Dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 6. Copy Application Code
COPY . .

# 7. Expose Port 8000
EXPOSE 8000

# 8. Run Command (Using server:app)
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8000"]