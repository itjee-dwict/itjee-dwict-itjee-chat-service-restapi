# Frontend Dockerfile
FROM node:18-alpine as build

WORKDIR /app

# 패키지 파일 복사 및 의존성 설치
COPY package*.json ./
COPY pnpm-lock.yaml ./
RUN npm install -g pnpm
RUN pnpm install

# 소스 코드 복사 및 빌드
COPY . .
RUN pnpm build

# Nginx를 사용한 서비스 단계
FROM nginx:alpine

# 빌드된 파일을 nginx로 복사
COPY --from=build /app/dist /usr/share/nginx/html

# nginx 설정 파일 복사
COPY nginx.conf /etc/nginx/nginx.conf

# 포트 노출
EXPOSE 80

# nginx 시작
CMD ["nginx", "-g", "daemon off;"]
