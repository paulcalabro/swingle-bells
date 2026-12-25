/**
 * @fileoverview Checks that the steps in the GitHub workflows are easy to tell
 * apart.
 */

import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';

const WORKFLOWS = new URL('../.github/workflows/', import.meta.url);

/**
 * Finds the steps that have no blank line above them. The first step of a job
 * doesn't need one, and a comment belongs to the step below it.
 * @param {string} text
 * @return {!Array<number>} The line numbers.
 */
function findCrampedSteps(text) {
  const lines = text.split(/\r?\n/);
  const crampedSteps = [];
  let stepIndent = null;
  lines.forEach((line, index) => {
    const indent = line.search(/\S/);
    if (/^\s*steps:\s*$/.test(line)) {
      stepIndent = lines.slice(index + 1)
                       .find((next) => /^\s*- /.test(next))
                       ?.search(/\S/);
      return;
    }
    if (indent !== stepIndent || !/^\s*- /.test(line)) {
      return;
    }
    let above = index - 1;
    while (/^\s*#/.test(lines[above])) {
      above--;
    }
    if (lines[above].trim() && !/^\s*steps:\s*$/.test(lines[above])) {
      crampedSteps.push(index + 1);
    }
  });
  return crampedSteps;
}

for (const file of readdirSync(WORKFLOWS)) {
  if (!/\.ya?ml$/.test(file)) {
    continue;
  }
  test(`${file} has a blank line between steps`, () => {
    const text = readFileSync(new URL(file, WORKFLOWS), 'utf8');
    const crampedSteps = findCrampedSteps(text);
    assert.deepEqual(
        crampedSteps, [],
        `Add a blank line above line ${crampedSteps.join(', ')}`);
  });
}
