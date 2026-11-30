FROM node:22-alpine

WORKDIR /app

# The Deplexo data volume is mounted at runtime. Keep the image build reproducible
# and install the tiny privilege-drop utility used by the startup entrypoint.
RUN apk add --no-cache su-exec

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

RUN addgroup -S -g 1001 appgroup \
    && adduser -S -D -H -u 1001 -G appgroup appuser \
    && mkdir -p /data/bitcider \
    && chown -R appuser:appgroup /app /data/bitcider

COPY deplexo-entrypoint.sh /usr/local/bin/deplexo-entrypoint.sh
RUN chmod 755 /usr/local/bin/deplexo-entrypoint.sh

ENV NODE_ENV=production
ENV PORT=3000
ENV BITCIDER_DATA_DIR=/data/bitcider

EXPOSE 3000

# The short root startup step repairs ownership on the mounted persistent volume,
# then immediately starts Node as the unprivileged UID 1001.
USER root
ENTRYPOINT ["/usr/local/bin/deplexo-entrypoint.sh"]
CMD ["node", "server.mjs"]
