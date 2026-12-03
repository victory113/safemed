#!/bin/sh
# Production entry point for the API.
#
# Two things this does that the development command does not.
#
# 1. Applies migrations before serving. On a managed host there is no human to
#    run `alembic upgrade head` between a deploy and the first request, and an
#    API answering against a schema one revision behind fails in ways that look
#    like application bugs. `set -e` means a failed migration stops the deploy
#    instead of starting a server against a half-built schema.
#
# 2. Binds the port the platform asks for. Render, Fly and Railway all inject
#    $PORT and route to it; hard-coding 8000 makes the health check time out and
#    the deploy roll back with nothing useful in the log.
set -e

echo "==> alembic upgrade head"
alembic upgrade head

# RUN_WORKER=1 starts the Celery worker inside this container instead of as a
# service of its own. Compose keeps them separate, which is the right shape and
# what the report describes; free hosting tiers bill per service and do not
# offer a free worker, so the deployed copy folds it in here.
#
# What this costs, stated plainly: the two processes share one 512 MB instance,
# and if the worker dies the container keeps serving HTTP, so nothing restarts
# it. Acceptable for a demonstration deployment, not for anything real.
if [ "${RUN_WORKER:-0}" = "1" ]; then
  echo "==> starting embedded Celery worker"
  /app/start-worker.sh &
fi

PORT="${PORT:-8000}"
echo "==> uvicorn on 0.0.0.0:${PORT}"
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT}"
