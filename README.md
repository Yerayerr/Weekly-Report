# Weekly Report

A web version of my weekly report deck (cover → Last Week / This Week Plan → Thank you).

- **Dates update themselves.** A new week starts each Monday at 00:00: "Last Week" and "This Week Plan" ranges and the month on the cover change on their own.
- **Work comes from Notion.** Tasks are read (never written) from the *Weekly Tracker* database in *Leasing Research & Dev*:
  - Last Week = tasks due last week.
  - This Week Plan = tasks due this week + anything *In progress*.
  - Other open tasks can be added from the "Other open tasks in Notion" list.
- **Edit without touching Notion.** Click an item to change its work title, status or category (Villaggio Outlets, Meetings, Business Analysis, Business Development, Others). Edits are saved per week in Vercel Blob storage.
- **Villaggio Outlets work is grouped on its own.** Any task whose name or Notion *Description* mentions Villaggio, SVO or outlet goes under *Villaggio Outlets*, listed first on the slide. Move any task in or out by changing its category.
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
