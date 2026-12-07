# volleyball-defence

An interactive playbook for team defence: where each of the six stands against every attack, and on free balls.

A single static page with no build step, in the same style as [sidiropoulos.github.io](https://sidiropoulos.github.io).

- `index.html`: the page
- `assets/site.css`: styles
- `assets/court.js`: the court, the scenarios and the quiz

Open `index.html` in a browser to preview it locally.

## Scenarios

- Their outside or opposite attacks: two blockers (default) or one, taking the line or the cross
- Their middle attacks: one blocker (default), or two with 4 or 2 helping
- Free ball: setter from the back row (1) or the front row (2)

Each scenario has its own link, for example `#outside-double-line` or `#free-back`, so one can be sent to the team.

## Changing where somebody stands

Positions live at the top of `assets/court.js`, as `[x, y, job]` in metres on our half of the court:
`x` runs from 0 (left sideline) to 9 (right sideline), `y` from 0 (the net) to 9 (our end line).

The pin scenarios are written once, for their outside hitter, and mirrored for their opposite.
