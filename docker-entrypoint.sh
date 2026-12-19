#!/bin/sh
set -eu

mkdir -p /data
./node_modules/.bin/prisma migrate deploy
exec node server.js
