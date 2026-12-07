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
* **Error:** `` `--datasource-provider` on `prisma init` is a Prisma 7 flag and is not available in Prisma 8 ``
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

## Error 7 - Rate-limit option spelling mistake
* **Date:** 2026-11-29
* **Error:** `ValidationError: Unexpected configuration option: windowsMs`
* **Cause in simple words:** I typed `windowsMs`. The correct option is `windowMs`.
* **Fix:** Remove the extra `s` in `app.js` line 11, then restart the server.
* **Lesson:** Library option names must be exact. One extra letter can stop the server at startup.

Error: P1012 - relation field `user` on model `Bill` is missing an opposite relation field on model `User`
Cause: Prisma relations are two-way, Bill pointed to User but User had no bills field
Fix: Add `bills Bill[]` to User model, run migrate again
Lesson: Every @relation needs a field on both models

Error: BulkError: products.bulkAdd(): 2 of 2 operations failed. Key already exists
Cause: bulkAdd fails if the key already exists in IndexedDB, and React StrictMode runs the effect twice in dev
Fix: Use bulkPut instead of clear + bulkAdd - bulkPut adds or updates safely
Lesson: bulkAdd = add only, bulkPut = add or update. For syncing, always use bulkPut.
