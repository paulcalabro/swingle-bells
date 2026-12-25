/**
 * @fileoverview Checks the style of the steps in the GitHub workflows: a blank
 * line between them, and a full sentence as the title of each.
 */

import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';

const WORKFLOWS = new URL('../.github/workflows/', import.meta.url);

/** A title that starts with a capital letter and ends with punctuation. */
const SENTENCE = /^(["']?)[A-Z].*[.!?]\1$/;

/**
 * Finds the first line of every step.
 * @param {!Array<string>} lines
 * @return {!Array<number>} The indexes of the lines.
 */
function findSteps(lines) {
  const steps = [];
  let stepIndent = null;
  lines.forEach((line, index) => {
    const indent = line.search(/\S/);
    if (/^\s*steps:\s*$/.test(line)) {
      stepIndent = lines.slice(index + 1)
                       .find((next) => /^\s*- /.test(next))
                       ?.search(/\S/);
    } else if (indent === stepIndent && /^\s*- /.test(line)) {
      steps.push(index);
    }
  });
  return steps;
}

/**
 * Whether a step has a blank line above it. The first step of a job doesn't
 * need one, and a comment belongs to the step below it.
 * @param {!Array<string>} lines
 * @param {number} step
 * @return {boolean}
 */
function hasRoomAbove(lines, step) {
  let above = step - 1;
  while (/^\s*#/.test(lines[above])) {
    above--;
  }
  return !lines[above].trim() || /^\s*steps:\s*$/.test(lines[above]);
}

/**
 * Finds the title of a step. Its fields are sorted, so any line can hold it.
 * @param {!Array<string>} lines
 * @param {number} step
 * @return {string} The title, or an empty text if there is none.
 */
function getTitle(lines, step) {
  const fieldIndent = lines[step].indexOf('- ') + 2;
  for (let index = step; index < lines.length; index++) {
    const indent = lines[index].search(/\S/);
    if (index > step && indent >= 0 && indent < fieldIndent) {
      break;
    }
    const field = lines[index].slice(fieldIndent);
    if (field.startsWith('name: ')) {
      return field.slice('name: '.length).trim();
    }
  }
  return '';
}

for (const file of readdirSync(WORKFLOWS)) {
  if (!/\.ya?ml$/.test(file)) {
    continue;
  }
  const text = readFileSync(new URL(file, WORKFLOWS), 'utf8');
  const lines = text.split(/\r?\n/);
  const steps = findSteps(lines);

  test(`${file} has a blank line between steps`, () => {
    for (const step of steps) {
      assert.ok(
          hasRoomAbove(lines, step), `Add a blank line above line ${step + 1}`);
    }
  });

  test(`${file} has a sentence as the title of each step`, () => {
    for (const step of steps) {
      assert.match(
          getTitle(lines, step), SENTENCE,
          `Give the step at line ${step + 1} a name that is a full sentence`);
    }
  });
}
