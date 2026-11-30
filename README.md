# Mini RAG App

Backend API for an education platform where teachers share learning materials and students study with AI.

---

## About the application

**Mini RAG App** is a **Retrieval-Augmented Generation (RAG)** system built for schools and teachers.

**For teachers**

- Upload course files and books (PDF, text, and other supported formats).
- Organize content so it can be indexed and used by AI later.

**For students**

- Study from the same materials the teacher uploaded.
- Get help from AI models grounded in those documents (not generic answers only).
- Generate **personal practice exams** based on the books and notes available to them.

The API is the foundation for this workflow: storing documents, metadata, and (as the project grows) search and AI features. Today you can **upload** content and **list** everything the teacher has added.

All HTTP routes live under the prefix **`/api/v1`**.

---

## Dependencies

You need these on your machine before you run the app:

| Requirement | Purpose |
|-------------|---------|
| **Node.js** (LTS recommended) | Runs the NestJS server |
| **npm** | Installs packages (comes with Node.js) |
| **PostgreSQL** | Database for content records |
| **Git** | Clone and update the project (optional) |

Main libraries used in the project:

| Technology | Role |
|------------|------|
| [NestJS](https://nestjs.com/) | API framework |
| [Prisma](https://www.prisma.io/) | Database access and migrations |
| [PostgreSQL](https://www.postgresql.org/) | Data storage |
| [Valibot](https://valibot.dev/) | Request validation |

---

## Install, setup, and run

Follow these steps in order.

### 1. Clone and install

```bash
git clone <your-repo-url>
cd mini-rag-app
npm install
```

### 2. Environment variables

Copy the example file and edit your local values (never commit `.env`):

```bash
cp .env.example .env
```

Open `.env` and set at least:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `STORAGE_PATH` | Yes | Folder for uploaded files (e.g. `storage`) |
| `PORT` | No | API port (default `5000`) |
| `OBSERVE_APP_KEY` | No | NestJS Observe monitoring |
| `OBSERVE_APP_SECRET` | No | NestJS Observe monitoring |

See [`.env.example`](.env.example) for all variables and comments.

### 3. Database setup

Make sure PostgreSQL is running, then apply migrations:

```bash
npx prisma migrate deploy
npx prisma generate
```

For local development you can use `npx prisma migrate dev` instead of `deploy` when you change the schema.

### 4. Run the application

**Development (auto-reload):**

```bash
npm run start:dev
```

**Production build:**

```bash
npm run build
npm run start:prod
```

The server starts on `http://localhost:5000` (or your `PORT`).

### 5. Quick API check

**List uploaded content:**

```bash
curl http://localhost:5000/api/v1/content-manager
```

**Upload a file** (multipart form: field `title` + file field `file`):

```bash
curl -X POST http://localhost:5000/api/v1/content-manager/upload \
  -F "title=Chapter 1" \
  -F "file=@/path/to/your/document.pdf"
```

### 6. Useful commands

| Command | What it does |
|---------|----------------|
| `npm run test` | Run unit tests |
| `npm run lint` | Check code style |
| `npm run build` | Compile TypeScript |

---

## License

Private project — see repository settings for license details.