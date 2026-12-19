# Secret Santa, Sorted 🎅

A private, constraint-aware Christmas gift exchange with a festive, interactive frontend and an AWS-ready serverless backend. Built for **WinterHacks 2026**.

> **Project status:** The frontend and backend implementation are complete, and the application has passed its local automated tests. The AWS SAM template has been validated and the Lambda package has been built successfully. However, deployment to live AWS services is currently pending due to an AWS account service-access issue. The application does not claim to have live AWS integration until deployment is completed.

## Features

- **Authentication:** Cognito sign-up, email verification, sign-in and sign-out.
- **Exchange management:** Multi-step exchange creation and backend-validated invite codes.
- **Fair matching:** Constraint-aware gift assignment generated server-side, with private assignment reveals.
- **Wishlists:** Personal wishlists and private mutual restrictions.
- **Gift tracking:** Track gift progress and reveal assignments through a gift-opening experience.
- **Dashboard:** Exchange countdowns, readiness progress and recent activity.
- **Festive experience:** Animated snowfall, CSS 3D Christmas tree, interactive gift box, tilt cards, confetti, toasts, skeleton loaders and page transitions.
- **Mini-games:** Catch the Gifts, Memory Match, Santa's Quiz and Lucky Gift Box.
- **Kindness tree:** Save kindness ornaments to your account.
- **Wishes wall:** Moderated, per-exchange community message wall.

## Tech Stack

**Frontend**
- React 18
- Vite
- React Router
- Framer Motion
- Lucide
- amazon-cognito-identity-js

**Backend and AWS**
- Node.js 24
- AWS Lambda
- Amazon API Gateway HTTP API
- Amazon Cognito
- Amazon DynamoDB
- AWS Serverless Application Model (SAM)
- AWS SDK for JavaScript

Three.js was deliberately not used. The interactive 3D scene is implemented using CSS 3D for a lighter experience on lower-end devices.

## Project Structure

```text
src/                  React application
  services/           API transport and domain services
  services/api/       Cognito authentication
  services/demo/      Optional browser-only demo mode

backend/
  template.yaml       AWS SAM infrastructure template
  src/                Lambda handler, routes and dependencies
  test/               Backend API tests

shared/
  matching.js         Shared constraint-aware matching engine
  matching.test.js    Matching algorithm tests
```

## Local Setup

### Prerequisites

- Node.js 24 or compatible Node.js version
- npm

### Installation

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### Run Tests

```bash
npm test
```

### Production Build

```bash
npm run build
```

## Demo Mode

The application includes an optional browser-only demo mode.

Add the following to `.env`:

```env
VITE_DEMO_MODE=true
```

Demo mode:
- Displays a permanent DEMO MODE banner.
- Does not require AWS credentials or deployed services.
- Stores data locally in the browser.
- Does not use Cognito or DynamoDB.
- Includes simulated participants for testing the matching experience.

Demo mode is intended only for local exploration and is not a secure production environment.

## Environment Variables

Frontend configuration (`.env`):

```env
VITE_API_BASE_URL=
VITE_AWS_REGION=
VITE_COGNITO_USER_POOL_ID=
VITE_COGNITO_CLIENT_ID=
VITE_DEMO_MODE=
```

These are public build-time configuration values. Never place AWS access keys or private credentials in frontend environment variables.

Backend configuration (`backend/src`):

- `TABLE_NAME` — DynamoDB table name, configured by the SAM template.
- `WALL_BLOCKED_TERMS` — Optional comma-separated blocked terms for the wishes wall.

The Lambda function uses its assigned IAM execution role. AWS access keys are not embedded in the application.

## AWS Architecture

The planned serverless architecture uses:

1. **Amazon Cognito** — User registration and authentication.
2. **Amazon API Gateway** — HTTP API endpoints protected by a Cognito JWT authorizer.
3. **AWS Lambda** — Backend business logic and exchange management.
4. **Amazon DynamoDB** — Persistent storage for users' exchanges, wishlists, restrictions and assignments.
5. **AWS SAM** — Infrastructure definition and deployment packaging.

The SAM template defines these resources. Live AWS resource provisioning is still pending.

## AWS Deployment

### Prerequisites

- AWS account with access to the required services.
- AWS CLI.
- AWS SAM CLI.
- Node.js 24.

### 1. Install Lambda Dependencies

```bash
cd backend/src
npm install
cd ../..
```

### 2. Validate the SAM Template

```bash
sam validate --lint --template-file backend/template.yaml
```

### 3. Build the Lambda Application

```bash
sam build --template-file backend/template.yaml
```

### 4. Deploy to AWS

Once the required AWS services are available:

```bash
sam deploy --guided --template-file backend/template.yaml
```

Follow the prompts and configure the frontend origin through the `AllowedOrigin` parameter.

### 5. Configure the Frontend

After a successful deployment, copy the CloudFormation outputs into the root `.env`:

- `ApiBaseUrl` → `VITE_API_BASE_URL`
- `AwsRegion` → `VITE_AWS_REGION`
- `CognitoUserPoolId` → `VITE_COGNITO_USER_POOL_ID`
- `CognitoClientId` → `VITE_COGNITO_CLIENT_ID`

Restart the development server and test registration, authentication, exchange creation and matching.

### 6. Frontend Hosting

The intended hosting option is AWS Amplify Hosting.

After the backend is deployed:
- Connect the GitHub repository.
- Configure the four frontend environment variables.
- Add the Amplify domain to the API's allowed CORS origin.
- Redeploy the backend with the production origin.
- Configure an SPA rewrite to `/index.html`.

## API Overview

All protected routes require a Cognito ID token in the `Authorization` header.

| Method | Endpoint | Purpose |
|---|---|---|
| POST / GET | `/exchanges` | Create and list exchanges |
| GET / PUT / DELETE | `/exchanges/{id}` | Read and manage exchanges |
| POST | `/exchanges/{id}/close` | Close registration |
| GET | `/invites/{code}` | Validate invitation |
| POST | `/exchanges/{id}/join` | Join an exchange |
| GET | `/exchanges/{id}/participants` | List participants |
| GET / POST | `/exchanges/{id}/wishlist` | Read and add wishlist items |
| PUT / DELETE | `/wishlists/{itemId}` | Update or delete wishlist items |
| GET / POST | `/exchanges/{id}/restrictions` | Manage private restrictions |
| POST | `/exchanges/{id}/generate` | Generate gift assignments |
| GET | `/exchanges/{id}/my-assignment` | Retrieve personal assignment |
| GET / PUT | `/exchanges/{id}/gift-status` | Track gift progress |
| GET / POST | `/kindness` | Kindness ornaments |
| GET | `/activity` | Recent activity |
| GET / POST | `/exchanges/{id}/wall` | Wishes wall |
| POST / DELETE | `/exchanges/{id}/wall/{postId}` | Report or moderate wall posts |

## Security and Privacy

- User identity is derived from verified JWT claims.
- Backend routes enforce membership and organizer permissions.
- Gift assignments are generated server-side.
- Users can access only their own assignments.
- No endpoint returns the complete assignment map.
- Activity records do not reveal gift pairings.
- Matching checks restrictions and prevents self-assignment.
- Wishes wall includes basic content moderation and reporting.

**Known limitations:** The draw's already-generated check is not yet protected by a DynamoDB transaction, so simultaneous organizer requests could race. Additional production hardening, including rate limiting and stronger moderation, is required before real-world deployment.

## Testing

The project includes automated tests for both the matching engine and backend API.

Current local test results:

- **12 matching engine tests passed**
- **15 backend API tests passed**
- **27 total tests passed**

Tests cover:
- Valid gift assignments.
- Self-assignment prevention.
- Mutual restrictions.
- Impossible matching scenarios.
- Duplicate participant handling.
- Repeat-generation protection.
- Authorization and organizer permissions.
- Invite validation.
- Wishlist privacy.
- Message wall moderation.

These tests run locally using an in-memory store. They do not constitute live AWS integration tests.

## Future Enhancements

- Dropout recovery UI and API integration.
- Anonymous Santa-to-recipient messaging.
- AI-powered gift suggestions.
- Scheduled SNS gift-exchange reminders.
- Stronger production moderation and rate limiting.
- Transaction-safe assignment generation.

---

**Built with festive creativity and serverless architecture for WinterHacks 2026.** 🎄
