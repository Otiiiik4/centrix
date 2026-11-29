# Centrix

**Real-time coordination platform for construction sites.**

Centrix replaces phone calls, WhatsApp groups and paper drawings on a construction site with one live operational overview. It shows which zone is ready, which is waiting and which is blocked, so subcontractor crews don't arrive for nothing and contractors stop paying for idle time.

> **Status:** early-stage prototype, under active development. Not production-ready yet.

---

## The problem

On a typical site, dozens of subcontractor crews (masons, electricians, plumbers, HVAC) work the same sectors in sequence. When one crew falls behind, material is missing or two trades collide in the same space, the next crew shows up for nothing. Existing construction-management platforms target large general contractors and need training. Small and mid-size firms, and the workers in the field, mostly don't use them.

## How it works

Centrix has three roles:

| Role | Who | Access | What they do |
|---|---|---|---|
| **Owner** | Developer, investor, company owner | Account | Creates projects, uploads floor plans, manages subcontractor companies |
| **Coordinator** | Site manager, dispatcher | Quick PIN | Assigns teams to zones, manages the schedule, changes zone readiness, resolves reported blockers |
| **Worker** | Member of a subcontractor crew | QR code in the zone | Sees the zone status and their task, reports completion or a blocker with a photo |

Every zone on a floor plan works like a traffic light:

- 🟢 **Ready**: the zone is free for the next trade
- 🟠 **Waiting**: waiting for a previous trade, space or material
- 🔴 **Blocked**: a collision or technical problem stops work

Every zone has its own QR code, printed and stuck at the zone entrance. A worker scans it and immediately sees what's going on there, with no registration and no password.

## What works today

- **Three-panel command center**
  - Left panel: daily overview, active tasks, subcontractor teams
  - Center: interactive floor-plan map with floor switching, clickable zones and color-coded readiness
  - Right panel: zone detail with a live deadline countdown (HH:MM:SS), assigned teams and an incident report form
- **Drag-and-drop team deployment** (`@dnd-kit`): drag a team from the team manager onto a zone on the map
- **Collision engine**: flags incompatible trades in the same zone (for example wet work next to electrical)
- **Activity feed** with severity levels (normal / warning / critical) and toast notifications
- **Synthesized sound engine**: 13 UI sounds generated with the Web Audio API, with no audio files
- **Extra screens**: Gantt timeline, owner analytics, admin QR-code generator, command palette with keyboard shortcuts, onboarding tour, help page
- **Data layer started**: Prisma schema (users, companies, projects, floors, zones, teams, tasks, activity) on Supabase Postgres, plus server actions for owner login, admin registration, project creation and the worker view

## Not done yet

- Most of the dashboard still runs on in-memory demo data (`src/lib/mockData.ts`). State resets on refresh and doesn't sync between devices.
- Real-time sync between clients (Supabase Realtime)
- Full authentication and role permissions. ⚠️ Passwords are currently stored in plain text, so hashing must happen before any real use.
- Field QR workflow end to end: mobile zone page and photo upload to Supabase Storage
- Binding teams to specific zones in the database (currently project-level)

## Roadmap

1. Move the dashboard from mock data to the database
2. Real-time sync with Supabase Realtime
3. Proper auth: hashed passwords, coordinator PIN, worker access via QR, row-level security
4. QR field workflow with incident photos
5. Tests and security hardening
6. Pilot with 1–2 local construction or installation companies

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript + React 19
- Tailwind CSS 4, Framer Motion, lucide-react
- @dnd-kit for drag and drop
- Prisma 7 + PostgreSQL (Supabase)

## Getting started

```bash
npm install
cp .env.example .env        # fill in your own database connection
npx prisma generate
npx prisma db push          # create tables in your database
npm run dev
```

Then open <http://localhost:3000>.

## Related

- [`landing/`](landing): **GetCentrix**, the landing page that presents Centrix. It is a separate Next.js app with its own `package.json`; run it with `cd landing && npm install && npm run dev`.

## License

[GNU AGPL-3.0](LICENSE). You can use, study and modify the code freely. If you run a modified version as a service for others, you have to publish your changes under the same license.
