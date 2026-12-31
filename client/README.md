# The Story Machine

The Story Machine is a React/Vite interactive-fiction app backed by an Express
and MongoDB API. Create stories in the Studio, write and branch scenes, and read
stories from the Discover library.

## Run locally

1. Install dependencies in both `client` and `server` with `npm install`.
2. Copy `server/.env.example` to `server/.env`, set `MONGO_URI`, and generate
   `JWT_SECRET` with at least 32 random bytes, for example:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   `PORT` defaults to `5000`.
3. Start the API with `npm run dev` from `server`.
4. Start the website with `npm run dev` from `client` (Vite uses port `5173`).

## Story and scene API

- `POST /api/stories`, `GET /api/stories`, `GET /api/stories/:id`,
  `GET /api/stories/mine`, `PUT /api/stories/:id`, and
  `DELETE /api/stories/:id`
- `POST /api/scenes`, `GET /api/scenes/story/:storyId`,
  `GET /api/scenes/:id`, `PUT /api/scenes/:id`,
  `PUT /api/scenes/:id/choices`, and `DELETE /api/scenes/:id`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`,
  and `GET /api/auth/me`

Authentication uses a seven-day JWT in an HTTP-only cookie. Only published
stories appear in the public library; `GET /api/stories/mine` returns the
signed-in user's stories. Drafts are visible only to their creator. Deleting a
story also deletes its scenes. The first scene created for a story becomes its
starting scene; deleting that scene selects the earliest remaining scene.
Branch destinations must refer to scenes in the same story.
