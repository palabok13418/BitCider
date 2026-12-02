FROM node:22-alpine

WORKDIR /app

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

# Deplexo does not grant runtime setgroups/chown capabilities. Run directly as
# the unprivileged image user; the mounted /data volume must be accessible to it.
USER appuser:appgroup
ENTRYPOINT ["/usr/local/bin/deplexo-entrypoint.sh"]
CMD ["node", "server.mjs"]
