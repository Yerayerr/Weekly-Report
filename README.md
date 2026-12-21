# Weekly Report

A web version of my weekly report deck (cover → Last Week / This Week Plan → Thank you).

- **Dates update themselves.** A new week starts each Monday at 00:00: "Last Week" and "This Week Plan" ranges and the month on the cover change on their own.
- **Work comes from Notion.** Tasks are read (never written) from the *Weekly Tracker* database in *Leasing Research & Dev*:
  - Last Week = tasks due last week.
  - This Week Plan = tasks due this week + anything *In progress*.
  - Other open tasks can be added from the "Other open tasks in Notion" list.
- **Categories always match Notion's *Scope*.** Each task is listed under its Scope. **Meetings always comes first (01)**; the other Scopes (Business Analyst, New Project Development, Other, …) follow in the same order as the Scope options in Notion. Rename, add or reorder Scope options in Notion and the report follows on the next refresh. Tasks with no Scope go under *Other* and are flagged so you can set it in Notion.
- **Edit without touching Notion.** Click an item to change its work title or status for that week's report. To move a task to another category, change its Scope in Notion. Edits are saved per week in Vercel Blob storage.
- **Present** full screen or **Download .pptx**.

## How it runs

| Part | What it does |
| --- | --- |
| `public/index.html` | The whole page |
| `api/tasks.js` | Reads the Notion database with `NOTION_TOKEN` |
| `api/state.js` | Saves/loads edits in Vercel Blob |
| `lib/auth.js` | Optional password check (`APP_PASSWORD`) for every API call |

## Settings (Vercel → Project → Settings → Environment Variables)

| Name | Value |
| --- | --- |
| `APP_PASSWORD` | Optional. Set it to lock the site; it then asks for it once per device. Without it, anyone with the link can see and edit the report |
| `NOTION_TOKEN` | Secret of a Notion internal integration that has access to the Weekly Tracker |
| `NOTION_DATABASE_ID` | Optional. Defaults to the Weekly Tracker |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when the Blob store is connected |

### Getting the Notion token
1. Go to https://www.notion.so/profile/integrations → **New integration** → type *Internal*, pick your workspace, capability **Read content** only → Save → copy the **Internal Integration Secret**.
2. In Notion open **Leasing Research & Dev → Weekly Tracker** → `•••` (top right) → **Connections** → add your integration.
3. Paste the secret into Vercel as `NOTION_TOKEN`, then **Redeploy**.
