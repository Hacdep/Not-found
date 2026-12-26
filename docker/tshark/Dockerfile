# docker/tshark/Dockerfile
# tshark uchun sandbox image. Yig'ish: npm run sandbox:build
# Asos image digest bilan qotirilgan, shuning uchun hamma aynan bir xil tizimni oladi.
FROM alpine:3.25.1@sha256:deacde40308b959536d03736c06b3d40e090189155a25fe244ec5c606cf9dc2e

RUN apk add --no-cache tshark

# Tarmoq, disk va xotira cheklovlari ishga tushirishda beriladi: lib/sandbox/runner.ts
USER 65534:65534
