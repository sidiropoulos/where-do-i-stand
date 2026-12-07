# where-do-i-stand

An interactive volleyball playbook: where each of the six of us stands in defence, on free balls and in hitter cover. With a quiz.

A single static page with no build step, in the same style as [sidiropoulos.github.io](https://sidiropoulos.github.io).

- `index.html`: the page
- `assets/site.css`: styles
- `assets/court.js`: the court, the scenarios and the quiz

Open `index.html` in a browser to preview it locally.

## Scenarios

- Their outside or opposite attacks: two blockers (default) or one, taking the line or the cross, with 6 playing double line or double cross
- Their middle attacks: one blocker (default), or two with the outside helping
- Their back row attacks, from 1 or from 6
- Their middle on a slide, and a ball set beyond the antenna
- Free ball, down ball and setter dump
- Our setter digs the first ball: who sets
- Hitter cover when we attack from 4 or from 2

Each scenario has its own link, for example `#outside-double-line` or `#free-back`, so one can be sent to the team.

## Changing where somebody stands

Positions live at the top of `assets/court.js`, as `[x, y, job]` in metres on our half of the court:
`x` runs from 0 (left sideline) to 9 (right sideline), `y` from 0 (the net) to 9 (our end line).

The pin scenarios are written once, for their outside hitter, and mirrored for their opposite.
