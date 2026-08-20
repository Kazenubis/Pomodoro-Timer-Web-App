# Pomodoro Timer

A work/break countdown timer with configurable intervals and a small
reward loop: each finished work session grows a plant one stage further.
Flask serves the page; the countdown itself runs entirely client-side.

![Pomodoro timer in break mode, coral ring, plant grown to stage 2 after one work session](screenshots/break_mode.png)

## Features

- Configurable work/break lengths (minutes, fractional allowed) with a
  circular SVG progress ring that depletes in real time and changes color
  on mode switch (moss green for work, coral for break)
- Automatically switches between work and break when the countdown hits
  zero, with an optional browser notification (gracefully skipped if
  notifications aren't available or permission is denied) and an audible
  chime — a bright three-note rise into break, a shorter two-note dip back
  into work — so you can tell a session ended without watching the screen.
  Toggleable, and the on/off choice is remembered between visits.
- A small growth loop: the plant icon advances a stage (🌱 → 🌿 → 🪴 → 🌳)
  each time a work session completes, giving a lightweight sense of
  progress across a session
- Distinct visual identity: light, sage/moss/soil palette with a rounded
  display face — a deliberate departure from this project set's other
  Flask apps, since a focus/rest timer shouldn't look like a dev-tool
  dashboard

## Tech Stack

Python 3 · Flask · vanilla JS (no framework — the countdown is simple
enough that one wasn't worth the dependency)

## Getting Started

```bash
git clone https://github.com/Kazenubis/pomodoro-timer.git
cd pomodoro-timer
pip install -r requirements.txt
python3 app.py
```

Then open `http://127.0.0.1:5000`, set work/break minutes if you want
something other than 25/5, and hit Start.

Run the tests:

```bash
python3 -m unittest test_app.py -v
```

## What I Learned

Waiting out a real 25-minute countdown isn't a realistic way to verify the
mode-switch logic, so the interval inputs accept fractional minutes
(`0.05` = 3 seconds) specifically so the behavior can be checked quickly —
both by hand and by a Playwright script that fills in tiny intervals,
starts the timer, and asserts the mode label actually flips from "Work" to
"Break" after the countdown hits zero. That's a case where making the
input more flexible than a real user would need it to be also made the
feature genuinely verifiable.
