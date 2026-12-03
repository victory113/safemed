#!/bin/sh
# Production entry point for the background worker.
#
# Compose runs the worker and the scheduler as two services, which is the right
# shape: beat decides *when*, the worker decides *how*, and either can be scaled
# or restarted without the other. Managed hosts bill per running service, so in
# deployment the schedule is embedded in the worker with -B and one process does
# both jobs.
#
# The trade-off is real and worth stating plainly: -B gives you exactly one
# scheduler, so this must never run at more than one replica or every scheduled
# job fires twice. With a single worker that is not a risk, and it halves what
# the deployment costs to run.
set -e

CONCURRENCY="${CELERY_CONCURRENCY:-2}"
echo "==> celery worker (embedded beat), concurrency=${CONCURRENCY}"
exec celery -A app.workers.celery_app worker \
  --beat \
  --concurrency="${CONCURRENCY}" \
  --loglevel=info
