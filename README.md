<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

YouApp Backend is a Nest.js + MongoDB backend for a technical test.  
It implements:

- JWT-based authentication (register & login)
- User profile with horoscope & zodiac
- Text/image/file chat between users
- Friend requests & friend list
- RabbitMQ integration for message notifications
- Dockerized setup for API, MongoDB, and RabbitMQ

This README explains how to install and run the application from scratch.

---

## 1. Prerequisites

Make sure you have the following installed on your machine:

- **Node.js** (LTS, e.g. 18+)
- **npm** (comes with Node.js)
- **Docker Desktop** (for Docker & Docker Compose)

Optional but useful:

- **curl** or **Postman** for testing APIs
- A GUI client for MongoDB (e.g. MongoDB Compass)

---

## 2. Project Structure (High Level)

Inside `youapp-backend`:

- `src/auth` – Authentication (register, login, JWT guard, user schema)
- `src/profile` – Profile CRUD, horoscope & zodiac, image upload
- `src/chat` – Chat rooms, messages, reactions, typing indicator, friend system
- `src/common` – Config, database connection, messaging (RabbitMQ), shared types
- `test` – Example e2e test
- `Dockerfile` – API Docker image definition
- `docker-compose.yml` – Orchestration for API, MongoDB, RabbitMQ
- `APP_FLOW_GUIDE.md` – Detailed application flow (in Indonesian)
- `CHAT_IMPLEMENTATION.md` – Deep dive into chat design
- `TESTING_GUIDE.md` – End-to-end testing scenarios

---

## 3. Environment Configuration

1. Go to the backend folder:

```bash
cd youapp-backend
```

2. Create `.env` file (if not present). Example:

```bash
NODE_ENV=development
PORT=3000

# MongoDB
MONGO_URI=mongodb://mongo:27017/youapp

# JWT
JWT_SECRET=super-secret-jwt-key
JWT_EXPIRES_IN=3600s

# RabbitMQ
RABBITMQ_URL=amqp://rabbitmq:5672
```

Notes:

- When running **inside Docker**, `MONGO_URI` should point to the Docker service name (`mongo`).
- When running **locally without Docker**, you can change it to `mongodb://localhost:27017/youapp`.

---

## 4. Installation (Local, without Docker)

If you want to run the Nest.js app directly on your machine:

1. Install dependencies:

```bash
cd youapp-backend
npm install
```

2. Make sure MongoDB is running locally, or adjust `MONGO_URI` accordingly.

3. Start the app:

```bash
# development
npm run start:dev

# or single run
npm run start
```

4. Open:

- API base URL: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api-docs`

> For full feature set (including RabbitMQ), it is recommended to use the Docker setup below.

---

## 5. Installation & Run with Docker (Recommended)

This is the **main** way to run the project, used during the technical test.

1. From the `youapp-backend` folder, build and start all services:

```bash
docker-compose up -d --build
```

This will:

- Build the Nest.js API image (`youapp-backend-api`).
- Start:
  - `youapp-api` (Nest.js) on `http://localhost:3000`
  - `youapp-mongo` (MongoDB) on port `27017`
  - `youapp-rabbitmq` (RabbitMQ) on `5672` and management UI on `http://localhost:15672`

2. Check container status:

```bash
docker-compose ps
```

You should see `api`, `mongo`, and `rabbitmq` all in `Up` status.

3. Access the services:

- **API**: `http://localhost:3000/api`
- **Swagger UI**: `http://localhost:3000/api-docs`
- **MongoDB**: `mongodb://localhost:27017`
- **RabbitMQ Management UI**: `http://localhost:15672`

Default RabbitMQ credentials (if not changed in `docker-compose.yml`):

- user: `guest`
- password: `guest`

---

## 6. First-Time Flow (Step-by-Step)

Once the app is running (via Docker or locally), you can follow this basic flow:

1. **Register a new user**
   - Endpoint: `POST /api/register`
   - Body example:

   ```json
   {
     "email": "user1@example.com",
     "username": "user1",
     "password": "password123",
     "confirmPassword": "password123"
   }
   ```

2. **Login**
   - Endpoint: `POST /api/login`
   - Body example:

   ```json
   {
     "email": "user1@example.com",
     "password": "password123"
   }
   ```

   - Copy the `accessToken` from the response.

3. **Authorize in Swagger**
   - Open `http://localhost:3000/api-docs`.
   - Click **Authorize**.
   - Paste the token **without** the word `Bearer` (Swagger will add it).

4. **Create Profile**
   - Endpoint: `POST /api/createProfile`
   - Example body:

   ```json
   {
     "name": "User One",
     "birthday": "28/12/2002",
     "height": 175,
     "weight": 70,
     "gender": "male",
     "interests": ["sport", "music"]
   }
   ```

5. **Start chatting**
   - Register and login a second user.
   - Use `POST /api/sendMessage` or `sendMessageImage` / `sendMessageFile` to send messages between users.
   - Use `GET /api/viewMessages` and `GET /api/searchMessages` to view/search chat history.

For a much more detailed, scenario-based guide, see `TESTING_GUIDE.md`.

---

## 7. Running Tests

Local (without Docker):

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

---
