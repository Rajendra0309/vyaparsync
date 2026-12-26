# Error Diary - VyaparSync

**Rule:** Read last 10 lines of terminal first. Find file + line number. Fix one thing, test again.

---

## Error 1 - `npm run dev` from root folder
* **Date:** 2026-11-27
* **Error:** `npm error ENOENT, Could not read package.json`
* **Cause in simple words:** I ran `npm run dev` in `vyaparsync/`, but `package.json` is inside `server/`. npm could not find it.
* **Fix:** `cd server`, then `npm run dev`.
* **Lesson:** Always run npm commands from the folder that has `package.json`.

---

## Error 2 - `nodemon` cannot execute binary file
* **Date:** 2026-11-27
* **Error:** `nodemon: cannot execute binary file: Exec format error`
* **Cause in simple words:** Project was on an SD card at `/run/media/raj/.../sd card pro/`. Linux mounts that card with `noexec`, so it cannot run programs from there.
* **Fix:** Move project to home folder `~/projects/vyaparsync`, delete `node_modules`, and run `npm install` again.
* **Lesson:** Never keep a Node project on a pen drive / SD card. Always keep it in the home folder on Linux.

---

## Error 3 - Prisma 8 `init` flag not available
* **Date:** 2026-11-27
* **Error:** `--datasource-provider` on `prisma init` is a Prisma 7 flag and is not available in Prisma 8
* **Cause in simple words:** npm installed latest Prisma 8, but the command was for Prisma 7. Prisma 8 changed init to `prisma orm init`.
* **Fix:** Pin Prisma to v7: `npm uninstall prisma @prisma/client`, then `npm install --save-dev prisma@7` and `npm install @prisma/client@7`. Then `npx prisma init` works.
* **Lesson:** Always check the major version when a CLI command fails. Pin the version we learn with.

---

## Error 4 - Prisma provider spelling mistake
* **Date:** 2026-11-27
* **Error:** `Provider "postresql" is invalid or not supported`
* **Cause in simple words:** I typed `postresql`. Correct spelling is `postgresql`.
* **Fix:** `npx prisma init --datasource-provider postgresql`
* **Lesson:** Copy the exact word from the error message. Terminal does not correct spelling.

---

## Error 5 - Prisma `url` property no longer supported in schema
* **Date:** 2026-11-28
* **Error:** `P1012 - datasource property url is no longer supported in schema files`
* **Cause in simple words:** In Prisma 7, the database URL moved from `schema.prisma` to `prisma7.config.ts`, and `PrismaClient` needs a `pg` adapter.
* **Fix:** Remove the `url` line from the schema, keep `url` in `prisma7.config.ts`, install `@prisma/adapter-pg`, and pass the adapter to `PrismaClient`.
* **Lesson:** Schema = what tables, Config = where is DB, Client = how to connect.

---

## Error 6 - `git status` shows untracked AI skills folders
* **Date:** 2026-11-28
* **Error:** `git status` shows many untracked files after `prisma init`
* **Cause in simple words:** Prisma creates AI skills folders (`.agents`, `.claude`, `.windsurf`) that are not part of our actual project code.
* **Fix:** Add those folders to the root `.gitignore`, then `git add` only real project files.
* **Lesson:** `git status` is not an error, it is a list. Never run `git add .` without checking it first.

---

## Error 7 - Rate-limit option spelling mistake
* **Date:** 2026-11-29
* **Error:** `ValidationError: Unexpected configuration option: windowsMs`
* **Cause in simple words:** I typed `windowsMs`. The correct option is `windowMs`.
* **Fix:** Remove the extra `s` in `app.js` line 11, then restart the server.
* **Lesson:** Library option names must be exact. One extra letter can stop the server at startup.

---

## Error 8 - Prisma relation field missing
* **Date:** 2026-12-01
* **Error:** `P1012 - relation field user on model Bill is missing an opposite relation field on model User`
* **Cause in simple words:** Prisma relations are two-way. `Bill` pointed to `User`, but `User` had no `bills` field.
* **Fix:** Add `bills Bill[]` to the `User` model, then run the migration again.
* **Lesson:** Every `@relation` needs a field on both models.

---

## Error 9 - IndexedDB bulk insert key already exists
* **Date:** 2026-12-05
* **Error:** `BulkError: products.bulkAdd(): 2 of 2 operations failed. Key already exists`
* **Cause in simple words:** `bulkAdd` fails if the key already exists in IndexedDB. React StrictMode also runs the effect twice in development.
* **Fix:** Replace `clear() + bulkAdd()` with `bulkPut()` because `bulkPut()` safely adds or updates records.
* **Lesson:** `bulkAdd` only adds records; `bulkPut` adds or updates records. Use `bulkPut` for syncing.

---

## Error 10 - Jest crashes on `pdfkit` / `fontkit`
* **Date:** 2026-12-10
* **Error:** `Must use import to load ES Module: node_modules/fontkit/dist/node/index.js`
* **Cause in simple words:** `pdfkit` depends on `fontkit`, which uses ES modules. Node can run it in the server, but Jest uses CommonJS and cannot load it with `require()`.
* **Fix:** Mock the PDF utility in `src/tests/api.test.js` so `pdfkit` never loads:
  ```js
  jest.mock("../utils/billPdf", () => ({
    generateBillPdf: jest.fn(async () => Buffer.from("fake pdf"))
  }));
  ```
* **Lesson:** Tests do not need a real PDF. Mock heavy or ES-module-only dependencies and test only the behavior under test.

---

## Error 11 - Login test returns 500 instead of 401
* **Date:** 2026-12-10
* **Error:** `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`
* **Cause in simple words:** When Jest loads `app.js` directly, `server.js` never runs, so `require("dotenv").config()` never runs and `DATABASE_URL` is empty.
* **Fix:** Add `require("dotenv").config();` as the first line of `src/tests/api.test.js`, before any other `require`.
* **Lesson:** `.env` is only loaded where `dotenv.config()` is called. A test that skips `server.js` must load it itself.

---

## Error 12 - Wrong-password login response code is wrong
* **Date:** 2026-12-10
* **Error:** `return res.json(401).json({ message: "Invalid email or password" });`
* **Cause in simple words:** `res.json(401)` sends `401` as the response body, then calling `.json()` again crashes. The crash was hidden by the earlier database configuration error.
* **Fix:** Change the code to `return res.status(401).json({ message: "Invalid email or password" });`.
* **Lesson:** Fix the first crash, re-run the tests, and the next hidden bug becomes visible.

---

## Error 13 - Jest does not exit after tests
* **Date:** 2026-12-10
* **Error:** `Jest did not exit one second after the test run has completed`
* **Cause in simple words:** Redis, MongoDB, and Prisma connections remain open after tests finish, so Jest continues waiting.
* **Fix:** Disconnect MongoDB, Redis, and Prisma in `afterAll()`, and use `"test": "jest --runInBand --forceExit"` in `package.json`.
* **Lesson:** Always close database connections in tests or Jest will hang during exit.

## Error 14 - Swagger login route not showing
* **Date:** 2026-12-18
* **Error:** `/api/auth/login` written in the Swagger comment without a colon at the end
* **Cause in simple words:** Swagger reads the comment as YAML. A route path must end with `:` like `/api/auth/login:`, otherwise Swagger cannot parse it and the route does not show in the docs page.
* **Fix:** Change `* /api/auth/login` to `* /api/auth/login:` in `src/routes/auth.js`.
* **Lesson:** In Swagger comments, indentation and the colon after the path both matter. One missing colon hides the whole API.

---

## Error 15 - `modules.exports` spelling mistake in `swagger.js`
* **Date:** 2026-12-18
* **Error:** `ReferenceError: modules is not defined`
* **Cause in simple words:** I typed `modules.exports` in `src/config/swagger.js`. Node only knows `module.exports`, there is no `modules` variable.
* **Fix:** Change `modules.exports = swaggerJsdoc(options);` to `module.exports = swaggerJsdoc(options);`.
* **Lesson:** `module.exports` is a fixed Node keyword. One extra letter crashes the server at startup.

---

## Error 16 - Swagger Execute gives Failed to fetch
* **Date:** 2026-12-18
* **Error:** Swagger UI shows `Failed to fetch. Possible Reasons: CORS, Network Failure` when clicking Execute, even though the docs page loads and the server does not crash.
* **Cause in simple words:** The docs page was opened through the frontend at `http://localhost:5173`, but Swagger was told to call `http://localhost:5000` directly. The browser treats 5173 and 5000 as different origins and blocks the request. Helmet's default Content-Security-Policy also breaks Swagger UI.
* **Fix:** In `src/config/swagger.js`, change `servers: [{ url: "http://localhost:5000" }]` to `servers: [{ url: "/" }]` so Swagger calls the same host the page was opened from. In `src/app.js`, use `app.use(helmet({ contentSecurityPolicy: false }));` and `app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5000"] }));`.
* **Lesson:** Failed to fetch in Swagger is a generic message. Check the page origin, the Swagger server URL, CORS origins, and Helmet CSP together—the real reason is in the browser Console / Network tab, not in Swagger's message.

---

## Error 17 - Real secrets in `docker-compose.yml` in a public repo
* **Date:** 2026-12-18
* **Error:** Real Postgres password and JWT secret written directly in `docker-compose.yml`, and the GitHub repo is already public.
* **Cause in simple words:** Anyone can open a public repo and read every committed file. A secret in a committed file is not secret anymore, even if I remove it in the next commit, because Git history keeps the old version.
* **Fix:** In `docker-compose.yml`, use variables `${POSTGRES_PASSWORD}` and `${JWT_SECRET}`. Keep real values only in a root `.env` file that is in `.gitignore`. Commit only `.env.example` with fake values. Check with `git status` and `git ls-files | grep -E '(^|/)\.env$'` that no `.env` is tracked. Change the old secrets because they are already public.
* **Lesson:** Committed file = public file. Secrets go in `.env` only, never in code, compose files, or Docker images.

---

## Error 18 - Prisma Client not found inside Docker
* **Date:** 2026-12-18
* **Error:** `Error: Cannot find module '.prisma/client/default'` when server container starts
* **Cause in simple words:** Prisma Client is generated code inside `node_modules/.prisma`. Docker excluded `node_modules` and used `npm install --omit=dev`, so the Prisma CLI was skipped and the client was never generated inside the image.
* **Fix:** In `server/Dockerfile`, add `RUN apk add --no-cache openssl libc6-compat`, use `npm install` without `--omit=dev`, and add `RUN npx prisma generate` after copying the code.
* **Lesson:** Generated code must be generated again inside Docker. If it only exists in local `node_modules`, the container will not have it.

## Error 19 - Razorpay `key_id` mandatory inside Docker
* **Date:** 2026-12-20
* **Error:** `Error: key_id or oauthToken is mandatory at src/config/razorpay.js`, server container exits with code 1
* **Cause in simple words:** Razorpay keys were in `server/.env`, but `.env` is not copied into the Docker container. Docker Compose only passes variables listed in `docker-compose.yml`, and Razorpay keys were not in that list, so `process.env.RAZORPAY_KEY_ID` was empty inside Docker.
* **Fix:** Add real test keys to root `.env`, add `RAZORPAY_KEY_ID=${RAZORPAY_KEY_ID}` and `RAZORPAY_KEY_SECRET=${RAZORPAY_KEY_SECRET}` to `server` `environment` in `docker-compose.yml`, and fake values to `.env.example`. Restart with `docker compose down` and `docker compose up`; no rebuild is needed for an environment-variable change.
* **Lesson:** Every new environment variable must be added in 3 places: `server/.env` for local development, root `.env` plus `docker-compose.yml` variables for Docker, and `.env.example` with fake values for GitHub.

---

## Error 20 - Razorpay `key_id` mandatory in CI tests
* **Date:** 2026-12-21
* **Error:** `CI npm test` fails with `key_id or oauthToken is mandatory at src/config/razorpay.js`; the test suite fails to run and 0 tests run.
* **Cause in simple words:** GitHub Actions has no `.env` file, and `ci.yml` does not include the Razorpay keys. Importing `app.js` loads payment routes, which creates the Razorpay client immediately and crashes without a key.
* **Fix:** Add throwaway CI-only values `RAZORPAY_KEY_ID: rzp_test_ci_only` and `RAZORPAY_KEY_SECRET: ci-only-secret` to the `env:` block in `.github/workflows/ci.yml`. Real keys stay in `.env` only.
* **Lesson:** Every new environment variable must be added in all environments: local `server/.env`, Docker root `.env` plus Compose, CI `ci.yml` with throwaway values, and `.env.example` with fake values. Missing one breaks that environment only.

## Error 21 - Redis host written as a string
* **Date:** 2026-12-21
* **Error:** Redis error: `getaddrinfo ENOTFOUND process.env.REDIS_HOST || localhost` and `GET /api/products` returns `500 MaxRetriesPerRequestError`
* **Cause in simple words:** In `src/config/redis.js`, the host was written as `"process.env.REDIS_HOST || localhost"` with quotes around the whole expression, so Redis tried to find a computer with that literal name. The health route still worked because it does not use Redis, but the products route uses Redis cache first and crashed with no fallback.
* **Fix:** Change to `host: process.env.REDIS_HOST || "localhost",`—code outside quotes, only the fallback word inside quotes. Rebuild the Docker image with `docker compose up --build`.
* **Lesson:** Quotes turn code into plain text. Read the error hostname carefully—if it shows your code as text, quotes are in the wrong place.

---

## Error 22 - `authorize is not a function` in AI route
* **Date:** 2026-12-25
* **Error:** `TypeError: authorize is not a function at src/routes/ai.js`, server container exits with code 1
* **Cause in simple words:** I imported middleware with curly braces, `const { authorize } = require("../middlewares/authorize")`, but that file exports one function directly with `module.exports = authorize`. Destructuring a function gives `undefined`, and calling `undefined` as a function crashes the server. The folder name is also `middlewares` plural, not `middleware`.
* **Fix:** Import without braces: `const protect = require("../middlewares/auth");` and `const authorize = require("../middlewares/authorize");`. Keep braces only for object exports like `const { generateDescription } = require("../controllers/aiController");`.
* **Lesson:** `module.exports = functionName` needs import without braces. `module.exports = { functionName }` needs import with braces. Copy the import pattern from an existing working route file instead of guessing.

---

## Error 23 - Gemini model no longer available to new users
* **Date:** 2026-12-25
* **Error:** `POST /api/ai/product-description` returns `502 AI service failed`, server log shows Gemini `404: This model models/gemini-2.5-flash is no longer available to new users`
* **Cause in simple words:** The API key was correct, but Google retired `gemini-2.5-flash` for new users. AI model names change fast, and an old model name in code breaks the feature even when everything else is correct.
* **Fix:** Read the provider error message, it gave the replacement model. Change the URL in `src/controllers/aiController.js` to `models/gemini-3.5-flash-lite:generateContent` and rebuild with `docker compose up --build`.
* **Lesson:** When an external API fails, read the provider's error in the server log first. It often tells the exact fix. Later, keep the model name in an environment variable so it can change without a code change.

---

## Error 24 - Gemini returned empty description
* **Date:** 2026-12-25
* **Error:** `POST /api/ai/product-description` returns `502 AI returned empty description` even though Gemini accepted the request
* **Cause in simple words:** The code read only the first response part, `data.candidates[0].content.parts[0].text`. The new model can send text in a later part, so the first part had no text and the description looked empty.
* **Fix:** Join text from all parts: `const parts = data.candidates?.[0]?.content?.parts || [];` then `parts.map((part) => part.text || "").join("").trim()`. Log the full response shape if it is still empty.
* **Lesson:** External API response shape can change between models. Parse defensively, do not assume text is always in the first part.

---

## Error 25 - Update product gives 404 Cannot PUT
* **Date:** 2026-12-26
* **Error:** `PUT /api/product/<id> 404 Not Found`, response `Cannot PUT /api/product/<id>`, frontend showed generic save failed message
* **Cause in simple words:** Frontend called singular `/product/` but backend route is plural `/products/`. Express had no matching route, so it returned default HTML 404 page with no JSON message field, and frontend generic message hid the real reason.
* **Fix:** Change `api.put(`/product/${editingId}`)` to `api.put(`/products/${editingId}`)` in `client/src/pages/Products.tsx`. Check other calls with `grep -n '"/product' client/src/pages/Products.tsx`, all must be plural.
* **Lesson:** Read Network tab method, status, and response first. `Cannot PUT /path` message shows exact wrong path. Compare it letter by letter with backend route file.

---

## Error 26 - Deleted product SKU cannot be added again
* **Date:** 2026-12-26
* **Error:** `E11000 duplicate key error index: sku_1 dup key: { sku: "SUGAR-1KG" }` when adding a product that was deleted earlier
* **Cause in simple words:** Delete is soft delete, product stays in MongoDB with `isActive: false` to protect old bill history. SKU unique index still sees that inactive product, so creating same SKU again fails even though product is not visible in list.
* **Fix:** In `createProduct`, first search by SKU. If active product exists, return `409 SKU already exists`. If inactive product exists, reactivate it with new values and `isActive: true`. Also wrap create/update in try/catch so duplicate and validation errors return clean JSON messages instead of Express HTML 500 page.
* **Lesson:** Soft delete + unique field needs a restore path. Backend must return JSON error messages, otherwise frontend can only show generic guesses.

---

## Error 27 - Large image upload gives 413 with generic message
* **Date:** 2026-12-26
* **Error:** `POST /api/products/<id>/image 413 Request Entity Too Large`, frontend showed generic save failed message instead of image size reason
* **Cause in simple words:** Three layers had different limits. Nginx default body limit is 1MB, so it blocked the request before backend and returned HTML 413 with no JSON message. Multer limit is 2MB in backend, but its error happens in middleware before controller, so controller try/catch could not handle it. Frontend had no size pre-check.
* **Fix:** Set `client_max_body_size 10m;` in `client/nginx.conf` so Nginx only blocks truly huge files. Wrap `upload.single("image")` in route with error handler returning `400 Image too large, maximum 2MB allowed` JSON. Add frontend file size pre-check on select for instant message. Rebuild Docker so new nginx.conf and JS are picked up, hard refresh to clear service worker cache.
* **Lesson:** File upload limits exist at every layer: browser, Nginx, backend middleware. Set them in order, smallest real limit in backend with clear JSON error, larger abuse limit in Nginx, instant feedback in frontend.