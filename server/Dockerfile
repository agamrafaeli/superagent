# SuperAgent Multi-stage Dockerfile
# Optimized for both development and production deployments

# =============================================================================
# BASE STAGE - Common dependencies and setup
# =============================================================================
FROM python:3.11-slim as base

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    APT_KEY_DONT_WARN_ON_DANGEROUS_USAGE=1

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    wget \
    gnupg \
    ca-certificates \
    gcc \
    g++ \
    chromium \
    libnss3 \
    libnspr4 \
    libdbus-1-3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libatspi2.0-0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libxkbcommon0 \
    libpango-1.0-0 \
    libcairo2 \
    libasound2 \
    && rm -rf /var/lib/apt/lists/* /var/cache/apt/archives/*

# Create app directory
WORKDIR /app

# Create non-root user
RUN useradd --create-home --shell /bin/bash app

# =============================================================================
# DEPENDENCIES STAGE - Install Python dependencies
# =============================================================================
FROM base as dependencies

# Copy requirements first for better Docker layer caching
COPY requirements.txt .

# Install production dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Install Playwright browsers (needed for browser automation)
RUN playwright install chromium
RUN playwright install-deps chromium

# =============================================================================
# DEVELOPMENT STAGE - For development with hot-reload
# =============================================================================
FROM dependencies as development

# Install development dependencies
COPY requirements-dev.txt .
RUN pip install --no-cache-dir -r requirements-dev.txt

# Install debugging tools
RUN pip install debugpy

# Copy source code
COPY --chown=app:app . .

# Switch to non-root user
USER app

# Create required directories
RUN mkdir -p logs cache temp agent_data

# Expose ports (main app + debugger)
EXPOSE 8001 5678

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8001/health || exit 1

# Default command for development (with debugger)
CMD ["python", "-m", "debugpy", "--listen", "0.0.0.0:5678", "--wait-for-client", "-m", "uvicorn", "browser_use_server:app", "--host", "0.0.0.0", "--port", "8001", "--reload"]

# =============================================================================
# PRODUCTION STAGE - Optimized for production deployment
# =============================================================================
FROM dependencies as production

# Copy source code
COPY --chown=app:app . .

# Remove development files to reduce image size
RUN rm -f requirements-dev.txt \
    && rm -rf tests/ \
    && rm -rf .git/ \
    && rm -rf __pycache__/ \
    && find . -name "*.pyc" -delete \
    && find . -name "*.pyo" -delete \
    && find . -name "*~" -delete

# Switch to non-root user for security
USER app

# Create required directories
RUN mkdir -p logs cache temp agent_data

# Expose port
EXPOSE 8001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8001/health || exit 1

# Production command with multiple workers
CMD ["uvicorn", "browser_use_server:app", "--host", "0.0.0.0", "--port", "8001", "--workers", "4"]
