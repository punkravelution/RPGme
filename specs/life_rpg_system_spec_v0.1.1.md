
# Life RPG — System Specification v0.1.1
Fitness Progress Update

Last updated: 2026-03-08

---

# 1. Purpose of Version 0.1.1

Version 0.1.1 focuses on **fitness usability and visible progress**.

The system architecture remains unchanged.  
The goal is to make the application **useful for daily fitness tracking**.

Scope is limited strictly to **visual progress and better skill interaction**.

No new domains (finance, social, learning) are introduced.

---

# 2. Core Fitness Logging Rule

For fitness skills the user records **one result per day** — the best
performance of that day.

**Strict rule:** only one LogEvent per skill per day.

If the user beats their daily result later the same day, they should
**edit the existing event** for that day rather than creating a new one.

The system should detect if an event for the same skill and date already
exists and prompt the user to update it.

Examples:

Push-ups → best set of the day  
Squats → best set of the day  
Sprint → best time of the day  
Jump rope → best speed of the day  

LogEvent therefore represents **the best daily performance**.

---

# 3. New Screen — Skill Detail Screen

Clicking a skill on the Skills screen opens a **Skill Detail Screen**.

Purpose:
- show progress
- show history
- provide quick logging

Displayed elements:

Skill name  
Attribute  
Current Level  
Current XP  
XP until next level  

Metric information:

Best Result (all-time personal best)  
Last Result (most recent event)  

Graph:

Progress chart of all recorded events.

---

# 4. Progress Graph

Each Skill Detail screen includes a **progress graph**.

Graph type: line chart

X-axis: date  
Y-axis: metric value

Implementation: **Recharts** (React-native charting library)

Examples:

Push-ups  
20 → 22 → 24 → 27 → 30 → 32

Sprint  
14.2 → 14.1 → 13.9 → 13.6

### Metric Direction on Graph

For `higher_is_better` metrics: standard axis (up = better).

For `lower_is_better` metrics: **Y-axis is reversed** (flipped) so that
improvement always appears as an upward trend. Real values are shown on
the axis labels (e.g. 13.4s), but the axis direction is inverted.

---

# 5. Personal Best Highlight

When a new record exceeds the current personal best:

The LogEvent is marked as **Personal Best**.

Personal Best is **computed automatically** from event history using the
skill's `direction` property. It is not stored as a flag.

UI indicators:

⭐ Personal Best label on event  
Highlight in Skill Detail history  
Highlight in global History screen  

---

# 6. Skill History View

The Skill Detail screen includes a history list for that skill.

Displayed data:

Date  
Value  
Unit  
Personal Best marker (⭐)  

Sorted by: descending date (latest first)

Edit and Delete actions are available on each event in this view.

---

# 7. Quick Add Result

Skill Detail screen includes **Quick Add input**.

User flow:

Tap skill → open Skill Detail  
Enter metric value  
Tap Save  

If an event for the same skill and date already exists, prompt the user:
"You already have a record for today (value: X). Update it?"

After save:

LogEvent is written (or updated)  
Graph updates  
XP recalculates automatically  

---

# 8. Best Results Panel (Home Screen)

Home screen now includes a **Best Results section**.

Displays the current all-time best result for each skill.

Example:

Best Results

Push-ups — 32 reps  
Squats — 45 reps  
100m Sprint — 13.5 s  
Jump Rope — 120 jumps/min  
Reading Speed — 280 wpm  
Books Read — 5 books  

---

# 9. Input Validation

Each skill has min/max boundaries for its metric value.

| Skill | Min | Max | Unit |
|---|---|---|---|
| Push-ups | 1 | 500 | reps |
| Squats | 1 | 500 | reps |
| 100m Sprint | 5 | 60 | seconds |
| Jump Rope Speed | 10 | 300 | jumps/min |
| Reading Speed | 50 | 2000 | wpm |
| Books Read | 1 | 1000 | books |

Invalid inputs must be rejected with a clear error message.

Note: Books Read max will be revised in future versions.

---

# 10. Edit LogEvent

LogEvents must be editable.

User actions:

- Edit value (inline in both Skill Detail history and global History)
- Delete event

Edit/Delete are available in:

- Skill Detail Screen → skill history list
- Global History Screen

When edited or deleted:

XP and levels automatically recompute (derived from events).

---

# 11. No New Systems Introduced

Version 0.1.1 intentionally does **not introduce**:

- streaks
- achievements
- goals
- custom skills
- backend
- cloud sync
- social features
- financial tracking

Focus remains strictly on **fitness tracking usability**.

---

# 12. Expected Outcome

After version 0.1.1 the application should allow:

- fast recording of fitness results
- clear visualization of progress via graphs
- clear view of personal records
- editing and correcting logged data
- daily usability as a training tracker

This version establishes the **first real use case** for Life RPG.

Future versions (0.2+) may extend the system into other life domains.
