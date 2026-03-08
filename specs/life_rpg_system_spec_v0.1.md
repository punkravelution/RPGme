# Life RPG -- System Specification v0.1

> Last updated: 2026-03-07

## 1. Project Overview

Life RPG is a hybrid system that gamifies real-life activities using RPG
mechanics. Real-world actions are tracked through measurable metrics and
transformed into skills, attributes, and overall character progression.

The goal is to create a long‑term personal system for tracking life
progress through structured gameplay mechanics.

Version 0.1 is a minimal foundation focused on: - Tracking measurable
activities - Calculating skill progression - Aggregating attributes -
Displaying character progression

The system is designed to scale in the future into a full life‑tracking
platform including health, finance, career, and integrations with
external data sources.

------------------------------------------------------------------------

# 2. Core Design Principles

## Real Data First

All progression must originate from real measurable data.

Metrics represent real-world values such as: - repetitions - time -
counts - words per minute - books read

## Clear Progression Chain

All growth follows the same strict structure:

Metric → Skill → Attribute → Character Level

Direct connections between Metric and Attribute are not allowed.

## Event-Based Architecture

The system stores historical events instead of only current values.

This allows: - full progress history - recalculation of XP if formulas
change - graphs and analytics - long-term scalability

------------------------------------------------------------------------

# 3. Platform & Technology Stack

Version 0.1 will be implemented as a:

PWA (Progressive Web Application)

## Technology Stack

Frontend:

-   React
-   TypeScript
-   Vite

UI:

-   Tailwind CSS

Data Storage:

-   IndexedDB
-   Dexie (wrapper library)

Backend:

-   Not required for v0.1

Authentication:

-   None in v0.1

The application is **single-user and fully local**.
All data is stored in IndexedDB.

## Offline Mode

Offline functionality is required.

Because the application stores data locally using IndexedDB and runs as
a PWA, the application functions offline by default.

No server synchronization is required for version 0.1.

## Benefits

-   Works on desktop and mobile
-   Single codebase
-   Installable like an app
-   Offline support
-   Easy to iterate quickly
-   React ecosystem and tooling are mature
-   AI coding tools perform best with React

------------------------------------------------------------------------

# 4. Core Entities

## Character

Represents the user.

Fields: - name - age - height - weight

Important: Weight belongs ONLY to Character. Weight is entered manually
by the user after measuring on a scale. Weight is NOT a skill, metric,
or attribute.

The character also has an overall level calculated from attributes.

------------------------------------------------------------------------

## Attribute

Attributes represent abstract abilities.

Attributes in version 0.1:

-   Strength
-   Agility
-   Intelligence

Attributes grow based on related Skills.

Attributes have levels.

Attributes are calculated as the **simple average** of related Skill levels.

Version 0.1 does **not** use weights.

------------------------------------------------------------------------

## Skill

Skills represent measurable abilities.

Each skill: - belongs to one attribute - contains metrics - has XP - has
a level

Skills receive XP from recorded actions.

Version 0.1 Skills:

Strength: - Push-ups (metric: repetitions) - Squats (metric:
repetitions)

Agility: - 100m Sprint (metric: time) - Jump Rope Speed (metric: jumps
per minute)

Intelligence: - Reading Speed (metric: words per minute) - Books Read
(metric: book count)

------------------------------------------------------------------------

## Metric

Metrics are the raw numeric measurements of an activity.

Examples:

-   repetitions
-   time in seconds
-   words per minute
-   number of books

Metrics feed data into Skills.

### Metric Direction

Metrics must support different improvement directions.

Each metric includes a property: **direction**

Possible values:

-   `"higher_is_better"` — repetitions, books read, words per minute
-   `"lower_is_better"` — sprint time

This property determines how Progress XP is calculated.

------------------------------------------------------------------------

## LogEvent

A LogEvent records a real action performed by the user.

Examples:

Push-up session: date: 2026‑03‑07 skill: Push-ups repetitions: 32

Sprint attempt: date: 2026‑03‑08 skill: 100m Sprint time: 13.4 seconds

Reading session: date: 2026‑03‑09 skill: Reading Speed words_per_minute:
260

All events are stored in history.

XP and levels are calculated based on this data.

------------------------------------------------------------------------

# 5. Skill XP System (Hybrid)

Skills gain XP through two mechanisms.

Total Skill XP = Base XP + Progress XP

## Base XP

Awarded whenever a LogEvent is recorded.

Base XP = **10** (fixed per event)

Purpose: Reward consistency and activity.

Example: Recording a push-up workout grants 10 Base XP.

## Progress XP

Awarded **only** when the user improves their **personal best result**.

Comparison is always made against the **best recorded metric value**,
not the previous attempt. This avoids rewarding regressions or noise.

### Progress XP Formula

For metrics where higher is better:

    improvement = (new_value - best_value) / best_value

For metrics where lower is better:

    improvement = (best_value - new_value) / best_value

Progress XP:

    Progress XP = improvement × 100

### Example

    Best push-ups = 20
    New push-ups = 24
    Improvement = (24 - 20) / 20 = 0.20
    Progress XP = 0.20 × 100 = 20

    Total XP for this event = 10 (Base) + 20 (Progress) = 30

------------------------------------------------------------------------

# 6. Attribute Calculation

Attributes are calculated from related skill levels.

Example:

Strength = average(Push-ups level, Squats level)

Agility = average(Sprint level, Jump Rope level)

Intelligence = average(Reading Speed level, Books Read level)

This prevents attribute inflation caused by adding more skills.

------------------------------------------------------------------------

# 7. Character Level

Character Level is calculated from Attribute levels.

Example formula (conceptual):

Character Level = average(Strength, Agility, Intelligence)

Exact formulas may evolve later.

------------------------------------------------------------------------

# 8. Application Screens (Version 0.1)

The application contains four screens.

## Home Screen

Displays:

-   Placeholder avatar (static icon; customization postponed)
-   Character name
-   Age, Height, Weight
-   Attribute levels (Strength, Agility, Intelligence)
-   Character level

## Skills Screen

Displays:

-   List of all skills
-   Skill levels
-   XP progress bars
-   Best recorded metric value per skill

## Add Record Screen

Allows the user to log a new LogEvent for a skill.

Examples:

-   push-up repetitions
-   sprint time
-   reading speed
-   book completion

## History Screen

Displays chronological LogEvents.

Purpose:

-   View activity history
-   Show progress timeline

------------------------------------------------------------------------

# 9. Excluded from Version 0.1

The following systems are intentionally postponed:

-   professions
-   documents
-   finances
-   assets and liabilities
-   health integrations
-   smart watch integrations
-   Apple Health
-   blood tests
-   sleep modifiers
-   stress modifiers
-   custom user skills affecting attributes
-   avatar customization
-   authentication / multi-user
-   backend / server synchronization

These systems may appear in later versions.

------------------------------------------------------------------------

# 10. Future Vision

The long-term goal is a scalable life operating system capable of
tracking:

-   health metrics
-   sports activity
-   learning progress
-   financial status
-   professional development
-   personal growth

The architecture must remain modular to support future expansion.

------------------------------------------------------------------------

# 11. Development Philosophy

Development will proceed incrementally.

Process:

1.  implement a small feature
2.  test functionality
3.  understand system behavior
4.  continue to next step

The goal is clarity and stability rather than rapid feature
accumulation.

------------------------------------------------------------------------

# 12. Data Model & Storage Architecture

## Design Principles

-   Data is stored locally using **Dexie.js** over IndexedDB
-   XP and levels are **derived from LogEvents** (not stored directly)
-   Personal best values are **calculated on read** from event history
-   This enables full recalculation if formulas change in future versions

## IndexedDB Tables (Dexie Stores)

### characters

Stores the single user character.

| Field     | Type   | Description                    |
|-----------|--------|--------------------------------|
| id        | string | Primary key (auto or fixed)    |
| name      | string | Character name                 |
| age       | number | Character age                  |
| height    | number | Height in cm                   |
| weight    | number | Weight in kg (manual entry)    |
| createdAt | string | ISO date of character creation |

### skills

Stores skill definitions. Pre-seeded on first launch.

| Field       | Type   | Description                                       |
|-------------|--------|---------------------------------------------------|
| id          | string | Primary key (e.g. `"pushups"`)                    |
| name        | string | Display name (e.g. `"Push-ups"`)                  |
| attributeId | string | FK to attribute (e.g. `"strength"`)               |
| metricName  | string | Label for the metric (e.g. `"repetitions"`)       |
| metricUnit  | string | Unit label (e.g. `"reps"`, `"seconds"`, `"wpm"`)  |
| direction   | string | `"higher_is_better"` or `"lower_is_better"`       |

### logEvents

Stores every recorded action. The core data table.

| Field   | Type   | Description                         |
|---------|--------|-------------------------------------|
| id      | string | Primary key (auto-generated UUID)   |
| skillId | string | FK to skill                         |
| value   | number | Recorded metric value               |
| date    | string | ISO date-time of the event          |

## Entities NOT stored as tables

### Attributes

Attributes (Strength, Agility, Intelligence) are defined in code as
configuration, not in the database. Their levels are **calculated** at
runtime from related skill levels.

### XP and Levels

XP and levels are **derived**, not stored. On each read:

1.  Query all LogEvents for a given skill
2.  Calculate Base XP = count(events) × 10
3.  Walk events chronologically, track running best, sum Progress XP
4.  Total XP = Base XP + Progress XP
5.  Derive level from XP using the leveling curve

### Personal Best

Personal best is **computed** by scanning LogEvents for a skill and
selecting the best value based on the skill's `direction` property.

## Leveling Curve

XP required for each level (to be defined precisely):

    Level 1: 0 XP
    Level 2: 100 XP
    Level 3: 250 XP
    Level 4: 450 XP
    Level 5: 700 XP
    ...

The curve should be progressive (each level requires more XP than the
previous). Exact values will be tuned during testing.

## Attribute & Character Level

Attribute level = **floor**(average of related skill levels)

Character level = **floor**(average of all attribute levels)

Decision: `floor()` is used intentionally. Partial progress does not
count until the full level is achieved.

## Relationships Diagram

    LogEvent ──→ Skill ──→ Attribute ──→ Character Level
       │            │           │
       │            │           └── calculated from skill levels
       │            └── contains direction, metricName
       └── stores value, date, skillId

------------------------------------------------------------------------

End of Document
