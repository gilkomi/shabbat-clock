# Linux test image for the Home Assistant integration tests.
# Home Assistant itself does not run on Windows (it imports fcntl), so the tests run in here.
FROM python:3.14-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends build-essential libffi-dev libssl-dev git \
 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir uv
COPY requirements_test.txt /tmp/requirements_test.txt
RUN uv pip install --system -r /tmp/requirements_test.txt
WORKDIR /repo
