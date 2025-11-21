# Stage 0, "build-stage", based on Node.js, to build and compile the frontend
FROM node:20 as build-stage

WORKDIR /app

RUN npm install pnpm -g

COPY package.json *lock.yaml ./

RUN pnpm install

COPY src src
COPY [^.]* .
COPY .env.production .env

RUN pnpm build

# Stage 1, based on Nginx, to have only the compiled app, ready for production with Nginx
FROM nginx:1.27
WORKDIR /usr/share/nginx/html
COPY --from=build-stage /app/dist ./aetos-cube
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
COPY ./nginx-backend-not-found.conf /etc/nginx/extra-conf.d/backend-not-found.conf
