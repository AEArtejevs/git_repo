# Releases, going back, and database changes

This file answers the lecture 3 theory questions for our shop.

## 1. How we release

1. I make my change on a branch.
2. I open a PR. CI tests it (`test`, `frontend`, `integration`).
3. If all is green, I merge the PR into main.
4. I put a version tag on main, for example `v0.10.0`.
5. GitHub then packs the app into a ready-to-run copy and saves it as
   `ghcr.io/aeartejevs/online-shop:v0.10.0`.

Every version has its own saved copy, so we always know what code is in which version.

## 2. How we go back (rollback)

If a new version is broken, we run the last good version again:

    docker pull ghcr.io/aeartejevs/online-shop:v0.10.0

We do not fix things in a hurry on the live app. First we go back, then we fix it calmly on a branch.

Saved copies exist from v0.10.0 on. For older versions we would take the code from the tag
(`git switch --detach v0.9.0`) and build it again.

## 3. Database changes (migrations)

A migration is a small file that changes the database tables, for example "add the Order table".
Ours are in `online-shop/prisma/migrations/`, one folder per change.

- When the app starts in Docker, it first runs `prisma migrate deploy`.
  This adds every change the database does not have yet. Then the app starts.
- We never edit an old migration file. A new change always gets a new file.

**Problem:** going back to an old version of the app does NOT undo database changes.
The old app must still work with the new tables.

**So we change the database in small safe steps:**
- Adding something is safe (a new table, or a new column that may be empty or has a default value).
- Removing or renaming something is not safe in one step. First we release an app that no longer
  uses it. Only in a later release do we remove it from the database.

## 4. DORA: 4 numbers that show how well a team ships

| Number | Question | In our shop |
|---|---|---|
| Deployment frequency | How often do we release? | Count the version tags. We have 10 (v0.1.0 to v0.10.0). |
| Lead time for changes | How long from a change to its release? | Time from the first commit on a branch to its tag. Small branches keep it short. |
| Change failure rate | How many releases go wrong? | Releases that needed a fix ÷ all releases. Example: the first v0.10.0 release run failed because GitHub refused the upload. |
| Time to restore | How fast do we fix a broken release? | The v0.10.0 upload was fixed with one setting and a re-run, the same evening. |

Small PRs, CI on every PR, and one saved copy per version help all 4 numbers.