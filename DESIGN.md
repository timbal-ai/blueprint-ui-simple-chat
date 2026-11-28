# Design record

Fill this in **before** building, and keep it true: read it at the start of every session,
change it in the same turn as the decision it records. `registry/INDEX.md` explains each row.

The look is not a decision to make here. Buttons, radii, icons, type, motion and the inset
shell are fixed (`src/ui`, `src/styles`, `src/shell`). What varies per product is below.

## Direction

| Axis | Decision | Why |
|---|---|---|
| Product | _what this app is, in one line_ | |
| First job | _what the person does on `/`, as a verb with its object: "dispatch today's deliveries", "approve expenses", "chase an unpaid invoice". "See an overview" is not a job_ | |
| Entry | _the archetype `/` opens on: list-detail · board · map-list · schedule · queue · record · conversation · monitor (monitor needs the reason here)_ | |
| Density | _how many rows this person scans in a sitting: a few with room · a working list · hundreds, compact_ | |
| Places | _the rail's rows, in the user's nouns_ | |
| Agent | _where the agent is: its own `/chat` · a panel beside a screen · voice · none_ | |

## Screens

| Route | Job | Archetype | Blocks |
|---|---|---|---|
| `/` | | | |

## Decisions

_One line each, newest first: the date, what changed, why._
