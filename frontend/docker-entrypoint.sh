#!/bin/sh
set -eu

cat > /usr/share/nginx/html/config.js <<CONFIG
window.APP_CONFIG = {
  APP_NAME: "${APP_NAME:-DevOps Mini Project}",
  API_BASE_URL: "/api/tasks",
  STUDENT_NAME: "${STUDENT_NAME:-Your Full Name}",
  STUDENT_ID: "${STUDENT_ID:-Your Student ID}",
  STUDENT_CLASS: "${STUDENT_CLASS:-Your Class}"
};
CONFIG
