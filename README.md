# QuizMaster

## Live website

[Open the deployed website](https://codsoft-02-iota.vercel.app)

Frontend homepage is live. The database-backed API is currently unavailable (HTTP 503). The server supports both `MONGODB_URI` and the existing `MONGO_URI` environment key.


Quiz creation and practice app using HTML, CSS, JavaScript, Express and MongoDB.

## Setup

Configure `MONGODB_URI` as a hosting environment variable. Vercel routes are configured in `vercel.json`. Rotate previously committed DB credentials. Authentication is prototype-level; do not use real passwords or sensitive quiz data until it is hardened.

## Deployment status

The source has been updated. Full hosting and runtime verification are pending.
