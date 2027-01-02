# Plan: Present mode for the weekly scrum

Status: **all 14 chunks done.** Decks are set up at `/present/setup`, presented at
`/present` and listed at `/present/history`. See "Not yet checked" and "Later
ideas" for what's left.

Work happens on `feat/new-stuff`.

## Picking this up in Claude Code

Start a session in the repo and say:

> Read docs/plan-present-mode.md, then let's pick one of the later ideas.

Update the status line and the chunk list here as part of each chunk.

## How we work

- Split changes into commit-sized chunks and show the sequence first.
- Do one chunk at a time. Each leaves the app working and makes sense as a
  single commit.
- After each chunk, stop and list the files changed and a suggested commit
  message. Wait for "committed, proceed" before starting the next.
- **The user handles all git.** Claude never stages, commits, pushes, merges or
  opens PRs. Read-only git (status, diff, log) is fine.
- Ask before applying a migration or changing data: local dev uses the **live**
  Supabase database.

## Setting up a new machine

None of this comes across with git.

1. `git switch feat/new-stuff`, then `npm install`.
2. `npx skills install -a claude-code` restores the daisyUI and Supabase skills
   pinned in `skills-lock.json`. Start a new Claude Code session afterwards.
3. Create `.env.local` (gitignored). Easiest is to copy it from the old machine
   through a password manager or another private channel. Otherwise, set:

   | Variable | Where it comes from |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard, `scrumbox` project |
   | `SUPABASE_SECRET_KEY` | Supabase dashboard, API keys. Server-only. |
   | `SESSION_SECRET` | `openssl rand -hex 32` |
   | `EDITOR_PASSWORD_HASH` | bcrypt hash, see below |
   | `VIEWER_PASSWORD_HASH` | bcrypt hash, see below |

   To make a hash, run this in the repo, type the password and press Enter
   (nothing is shown while you type):

   ```sh
   read -rs PW; PW="$PW" node -e 'console.log(require("bcryptjs").hashSync(process.env.PW,12).replace(/\$/g,"\\$"))'; unset PW
   ```

   Keep the backslashes in the output. Next.js expands `$` in `.env` files, so
   an unescaped hash makes every login fail. The passwords are the app's own,
   not Supabase accounts.
4. Recreate the personal Claude Code settings, which apply to all projects:
   - `~/.claude/CLAUDE.md`: the rules from "How we work" above.
   - `~/.claude/settings.json`, merged with anything already there:

     ```json
     {
       "permissions": {
         "deny": [
           "Bash(git add *)",
           "Bash(git commit *)",
           "Bash(git push *)",
           "PowerShell(git add *)",
           "PowerShell(git commit *)",
           "PowerShell(git push *)"
         ]
       }
     }
     ```
5. Connect the Supabase connector in Claude if it should apply migrations.
6. `npm run dev` and log in with the editor password.

## What we're building

Before scrum, an editor sets up that week's deck: what changed is suggested
automatically, and they add any other tasks plus comments. Then they present it
as a stack of animated cards. It should feel showy and be configurable.

### Setup page: `/present/setup`, editors only

- Starts with suggested cards: finished, started and newly added since the last
  presentation, or the last 7 days the first time.
- Remove cards, drag to reorder, and search for any other task to add.
- Each card has a headline, a comment and an optional "blocked" or "shout-out"
  label.
- Free-text cards for things that aren't tasks, such as "Out Thursday".
- Deck options: title, theme, animation style, grouping by person or status.

### Presenter: `/present`

- Fills the browser window. Press F11 for full screen; it isn't forced.
- Title card with the week's numbers, then the stack, then "up next" and a
  lucky card draw.
- The top card flies off as the next one rises. Finished cards get some flair,
  such as an animated check or confetti.
- Arrow keys, space or click to move, Esc to exit.
- No edit controls on screen. Animations respect reduced motion.

### Saving

Each week is its own saved deck, so it can be prepared early and looked back on.

### Assumptions (stated, not yet confirmed)

- Only people with the editor password write comments. Logins are shared
  passwords, so the app can't tell teammates apart.
- Cards follow task edits until the deck is presented, then the deck is frozen
  and shows what was actually said.

### Left out for now

Live audience comments and PowerPoint export.

## Commit sequence

Done:

1. Date clearing fix, started/completed tracking and the "This week" panel
   (`cf1f538`)
2. Next.js 16.5.3 and daisyUI 5.8.3 (`ea0eaab`)
3. Remaining dependency updates; removed `theme-change` and `@supabase/ssr`
   (`5dd3465`)
4. Theme applied to the whole page, `cupcake` as the default (`ccbf0ba`)
5. daisyUI and Supabase skills (`88a70df`)
6. **Database:** migration `0010` with tables for decks and cards (`4e04cea`).
   Applied to the live database.
7. **Data and actions:** create, load and save decks, plus suggested cards
   (`5d40fef`).
8. **Setup page:** suggested cards with headlines, comments and labels, and
   removing cards. Linked from the dashboard for editors (`349fa6a`).
9. **Setup extras:** search for tasks to add, free-text cards, drag to reorder.
   Adding a removed task brings its card back with its comment.
10. **Presenter:** card stack, title and closing cards, keyboard controls.
    Started with the Present button on the setup page (`68a4424`).
11. **Showy bits:** check mark and confetti for finished cards, deck themes, four
    animation styles, grouping, reduced motion.
12. **History:** "Mark as presented" on the setup page locks a deck. Past decks
    are listed at `/present/history`; viewers only see presented ones (`8413403`).
13. **Lucky draw:** the last slide is a pixel art deck. Clicking it draws a card,
    with a quote and tagline for its suit (`fa21e84`).
14. **Rare cards:** seven rarities with their own effects and meanings, plus a
    joker. Each draw shows its odds and percentage; rare cards animate the
    multiplication. Presenting no longer forces full screen (`1352916`).

## Key facts / gotchas

- **Next.js 16.5 differs from older versions.** Read the relevant guide in
  `node_modules/next/dist/docs/` before writing code (see `AGENTS.md`).
- **Roles** are `viewer` and `editor`, in `lib/session.ts`. Every write action
  in `lib/actions.ts` calls `requireRole("editor")`; new ones must too.
  `proxy.ts` only checks that a session exists, for `/dashboard` and `/present`,
  so call `requireRole` in new pages too.
- **Database access** is server-only, through the secret key in
  `lib/supabase.ts`. RLS is on for the four existing tables in the live project,
  but the migration files don't turn it on. Enable it in `0010` for new tables.
- **Migration `0009` is already applied** to the live database. A trigger keeps
  `started_at` and `completed_at` correct. For tasks that existed before it,
  those dates are estimates taken from `updated_at`.
- **Decks** live in `lib/decks.ts`. `prepareDeck` creates a week's deck and adds
  suggestions from `suggestTasks` in `lib/metrics.ts`; running it again only adds
  what's new. `markDeckPresented` saves copies of the tasks and numbers and locks
  the deck. Nothing in the app unlocks it: clear `presented_at` in the database. `week_of` must be a Monday. The
  browser picks the current week (`lib/week.ts`), since the server's date can
  differ.
- **Deck themes and animations** are listed in `lib/decks.ts`, with their names in
  `lib/deck-labels.ts`. A new theme also has to be turned on in
  `app/globals.css`.
- **Lucky draw:** quotes and taglines are in `lib/playing-cards.ts`. The card art
  is drawn in code in `lib/card-pixels.ts`. Draws aren't saved.
- **Rare cards:** odds and meanings are in `lib/card-rarities.ts`, effects in
  `components/rare-card.module.css`. To preview one in `npm run dev`, add
  `&rarity=foil` (or any other rarity) to a `/present` link.
- **Draw odds:** `components/draw-odds.tsx`, with the animation timings at the
  top. An ordinary card is 1 in 53, not 52, because the joker is in the deck.
- **Themes:** `data-theme` is set on `<html>` from the `theme` cookie. The app
  itself only uses `cupcake` and `dracula`, named in `lib/theme.ts`. A deck's
  theme applies just to the presenter.
- **Drag and drop:** reuse `components/sortable.tsx`. The setup
  page also scrolls while dragging, with `pragmatic-drag-and-drop-auto-scroll`.
- **Checks for each chunk:** `npx tsc --noEmit`, `npm run lint`,
  `npm run build`, and load the page in `npm run dev`. A daisyUI CSS error once
  broke dev while the build only warned. Restart the dev server after installs.

## Not yet checked

- Dragging tasks, lists and checklist items in a browser since the drag-and-drop
  update in `5dd3465`.
- The theme toggle on the real dashboard. It was tested in Chrome on a copy of
  the login page.

## Later ideas

- View the board by person.
- Hide draft decks from viewers. They aren't listed, but the link works.
- A "blocked" status with a reason, and highlighting for overdue tasks.
- Leave backlog lists out of the headline percentage.
- An unarchive button (the action already exists).
- Confirm before deleting a task.
- Open tasks from Detailed view.
- Make "Last updated" count checklist and list edits, and use local time.
- Major updates held back: TypeScript 7, ESLint 10, iron-session 9,
  drag-and-drop core 4 and hitbox 3. React 19.3 is also waiting.
