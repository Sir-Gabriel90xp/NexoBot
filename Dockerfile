FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --chown=node:node engine.mjs whatsapp.mjs auth.mjs server.mjs ./
COPY --chown=node:node public ./public
RUN mkdir -p /app/data && chown node:node /app/data
USER node
ENV HOST=0.0.0.0 PORT=3080 DATA_DIR=/app/data
EXPOSE 3080
HEALTHCHECK --interval=30s --timeout=5s CMD ["node","-e","fetch('http://localhost:3080/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
CMD ["node","--env-file-if-exists=.env","server.mjs"]
