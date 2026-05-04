#!/bin/sh

echo "Waiting for database..."
until nc -z db 5432; do
  sleep 1
done

echo "Running migrations..."
npm run migration:run

echo "Starting app..."
npm run start:dev
