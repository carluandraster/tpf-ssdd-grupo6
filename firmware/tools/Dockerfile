FROM python:3.12-bookworm

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential ca-certificates curl git \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir platformio==6.2.0

# Wokwi CLI se instala desde el proveedor. La simulación se ejecuta en su nube.
RUN curl -fsSL https://wokwi.com/ci/install.sh -o /tmp/wokwi-install.sh \
    && WOKWI_CLI_INSTALL=/opt/wokwi-cli sh /tmp/wokwi-install.sh \
    && ln -s /opt/wokwi-cli/bin/wokwi-cli /usr/local/bin/wokwi-cli \
    && rm /tmp/wokwi-install.sh

WORKDIR /workspace
CMD ["sh"]

