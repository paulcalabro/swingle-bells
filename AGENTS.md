# Instructions for working in this repo

Swingle Bells is a browser game made with plain HTML, CSS, and JavaScript modules. It has no libraries and no build step. `README.md` describes the files.

**A push to `main` publishes the site** at https://swinglebells.christmas right away. Run the tests before you push.

## Commands

- Run the game: `python -m http.server`, then open http://localhost:8000. Opening `index.html` directly doesn't work.
- Run the tests: `npm test`. There is nothing to install.
- Lint the YAML files and workflows, with [uv](https://github.com/astral-sh/uv):
  - `uvx yamllint --strict .`
  - `uvx --from actionlint-py actionlint`
  - `uvx zizmor --offline .`

GitHub runs the tests and the linters on every push. It uses the linter versions in `.github/workflows/lint-workflows.yml`.

## Code

- Follow Google's [HTML/CSS](https://google.github.io/styleguide/htmlcssguide.html) and [JavaScript](https://google.github.io/styleguide/jsguide.html) style guides. `clang-format --style=Google` formats the JavaScript.
- Use names that say what a thing is, and describe functions with JSDoc.
- Only `gameplay.js` changes the state of play in `state.js`, and only `interface.js` changes the view. Everything else reads them.
- Keep the gameplay and the drawing apart. `gameplay.js` never imports from `draw/` or the files for the page, and `draw/` never imports `gameplay.js`. Put what both need in `state.js`, `settings.js`, or `aiming.js`. `tests/structure.test.js` checks this.
- Keep players' saved progress. If a storage key or its format changes, carry over the old data, and test that.
- Every level must be possible to finish with all three bells. If the physics or a level changes, `tests/levels.test.js` may need new tosses.

## YAML

- Start every file with `---`.
- Sort the fields alphabetically, except as described under Workflows. Leave the order alone where it has a meaning, such as in a list of steps.
- yamllint checks both. Its settings are in `.yamllint.yml`.

## Workflows

- Put the main parts in this order: `name`, `on`, `permissions`, `env`, `jobs`.
- Put `name` first wherever it appears, and sort the other fields after it.
- Write the name of each step as a full sentence with punctuation, such as "Check out the repository."
- Leave a blank line between steps.
- Keep the versions of tools in the `env` block, not in the steps. GitHub doesn't allow variables in `uses:`, so the versions of actions stay there.
- Run Python tools with uv.
- Fix every action to an exact commit. `.github/workflows/actions.lock` does this, so write the full version in `uses:`, such as `actions/checkout@v7.0.1`.
- Don't put commit hashes in `uses:`. The lockfile holds them, and its tool turns hashes there back into versions.
- Never edit `actions.lock` by hand. After changing an action by hand, or adding or renaming a workflow, run [`gh actions-lock`](https://github.com/github/gh-actions-lock) and commit the result. Otherwise the workflow fails to start.
- Dependabot updates the actions, in the workflows and the lockfile together. Update the versions in `env` by hand.

`tests/workflows.test.js` checks the order of the main parts, the step names, and the blank lines.

## Releases

- Number releases like `v1.0.4`, and describe what changed for players first.
- Use Oxford commas in the notes.
