# Swingle Bells

[![Tests](https://github.com/paulcalabro/swingle-bells/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/paulcalabro/swingle-bells/actions/workflows/test.yml?query=branch%3Amain)
[![Lint YAML](https://github.com/paulcalabro/swingle-bells/actions/workflows/lint-workflows.yml/badge.svg?branch=main)](https://github.com/paulcalabro/swingle-bells/actions/workflows/lint-workflows.yml?query=branch%3Amain)

Powered by peanuts and poor judgement.

A silly Christmas jungle game: baby elephants fling baby primates through the trees to light up a Christmas tree.

**Play:** https://swinglebells.christmas

<p>
  <img src="assets/images/title-screen.jpg" width="49%" alt="The title screen: a Christmas tree with a level on each bauble, elephants and primates in Christmas hats around it, and Santa flying above.">
  <img src="assets/images/level.jpg" width="49%" alt="A level: a baby lemur flies from one elephant to the next, past golden bells.">
</p>

## How to play

Get the baby to the elephant under the arrow, and ring the golden bells on the way.

| | Mouse or touch | Keyboard |
| --- | --- | --- |
| Aim | Pull back anywhere | Left and right arrows for the angle, up and down for the power |
| Toss | Let go | Space |
| Let go of a vine, or use a special move | Click or tap while the baby is in the air | Space |
| Go back to the tree | The tree button | Escape |

## Files

- `index.html`: the page
- `assets/css/style.css`: the styling
- `assets/js/`: the game, in JavaScript modules. `main.js` starts it, and `draw/` holds everything that draws. Each file says at the top what it does
  - `levels.js` holds the 15 levels
  - `physics.js` holds the rules for flying, swinging, and catching
  - `state.js` holds the state of play. Only `gameplay.js` changes it, and everything else reads it
  - `aiming.js` works out the toss that the player is aiming
  - `settings.js` holds choices that both the gameplay and the drawing follow, such as how much it snows
  - `progress.js` keeps the player's progress in the browser, and carries over progress from version 1.0.2 and earlier
- `assets/audio/music.mp3`: the music
- `assets/images/`: the screenshots in this README
- `tests/`: the tests
- `AGENTS.md`: the rules for working in this repo, for people and AI coding tools. `CLAUDE.md` points Claude Code to it

There is no build step. The code follows Google's [HTML/CSS](https://google.github.io/styleguide/htmlcssguide.html) and [JavaScript](https://google.github.io/styleguide/jsguide.html) style guides.

## Running it locally

Browsers only load JavaScript modules from a web server, so opening `index.html` directly does not work. Serve the folder instead, for example with `python -m http.server`, and open http://localhost:8000.

## Testing

Run `npm test`. It needs [Node.js](https://nodejs.org) 20 or later, and nothing to install. The tests check the physics, the game from the first toss to the win, that every level can be finished with all three bells, that saved progress is kept, that the sound button and the music work, that the gameplay and the drawing stay apart, and that the workflow files have a blank line between steps and a full sentence as the title of each. GitHub also runs them on every push, and shows the results on the summary page of the run. Below them, [github-test-reporter](https://github.com/ctrf-io/github-test-reporter) compares them with earlier runs.

A second workflow, "Lint YAML", checks every YAML file, including the workflows, with [yamllint](https://github.com/adrienverge/yamllint), [actionlint](https://github.com/rhysd/actionlint), and [zizmor](https://github.com/zizmorcore/zizmor). It runs them with [uv](https://github.com/astral-sh/uv). Every YAML file starts with `---`, and the fields are in alphabetical order, except for the main parts of a workflow: `name`, `on`, `permissions`, `env`, and `jobs`, in that order. The `name` of a step also comes first.

The versions of Node.js, uv, and the linters are in the `env` block of each workflow. Dependabot doesn't update those, so change them by hand.

`.github/workflows/actions.lock` fixes the exact commit of each action that the workflows use. After changing an action by hand, or adding or renaming a workflow, run [`gh actions-lock`](https://github.com/github/gh-actions-lock) and commit the result. Don't edit the file by hand.

Dependabot looks for new versions of the actions every week, once they are at least 7 days old. It opens a pull request that updates the workflows and the lockfile together.
