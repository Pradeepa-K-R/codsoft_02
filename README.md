# QuizMaster

## Live website

[Open the deployed website](https://codsoft-02-iota.vercel.app)

Frontend homepage is live. Database connectivity was verified on December 31, 2026 (HTTP 200). [Check backend readiness](https://codsoft-02-iota.vercel.app/health).


Quiz creation and practice app using HTML, CSS, JavaScript, Express and MongoDB.

## Setup

Configure `MONGODB_URI` as a hosting environment variable. Vercel routes are configured in `vercel.json`. Rotate previously committed DB credentials. Authentication is prototype-level; do not use real passwords or sensitive quiz data until it is hardened.

## Deployment status

The Vercel deployment and database readiness probe are verified. Full end-to-end workflows have not been tested; previously exposed credentials still need rotation. Use synthetic demo data only.
