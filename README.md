# Swingle Bells

Powered by peanuts and poor judgement.

A silly Christmas jungle game: baby elephants fling baby primates through the trees to light up a Christmas tree.

**Play:** https://swinglebells.christmas

Pull back anywhere and let go to toss. Tap in the air to let go of vines or use a special move.

## Files

- `index.html`: the page
- `assets/css/style.css`: the styling
- `assets/js/`: the game, in JavaScript modules. `main.js` starts it, and `draw/` holds everything that draws
  - `state.js` holds the state of play. Only `gameplay.js` changes it, and everything else reads it
  - `progress.js` keeps the player's progress in the browser, and carries over progress from version 1.0.2 and earlier
- `assets/audio/music.mp3`: the music
- `tests/`: the tests

There is no build step. The code follows Google's [HTML/CSS](https://google.github.io/styleguide/htmlcssguide.html) and [JavaScript](https://google.github.io/styleguide/jsguide.html) style guides.

## Running it locally

Browsers only load JavaScript modules from a web server, so opening `index.html` directly does not work. Serve the folder instead, for example with `python -m http.server`, and open http://localhost:8000.

## Testing

Run `npm test`. It needs [Node.js](https://nodejs.org) 20 or later, and nothing to install. The tests check the physics, that every level can be finished with all three bells, that saved progress is kept, and that the workflow files have a blank line between steps and a full sentence as the title of each. GitHub also runs them on every push, and shows the results on the summary page of the run. Below them, [github-test-reporter](https://github.com/ctrf-io/github-test-reporter) compares them with earlier runs.

A second workflow checks the workflow files themselves, with [actionlint](https://github.com/rhysd/actionlint) and [zizmor](https://github.com/zizmorcore/zizmor).

`.github/workflows/actions.lock` fixes the exact commit of each action that the workflows use. After adding, removing, or updating an action, or adding a workflow, run [`gh actions-lock`](https://github.com/github/gh-actions-lock) and commit the result. Don't edit the file by hand.

Dependabot looks for new versions of the actions every week, once they are at least 7 days old. It opens a pull request that updates the workflows and the lockfile together.
