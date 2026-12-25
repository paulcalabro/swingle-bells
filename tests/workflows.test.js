/**
 * @fileoverview Checks the style of the GitHub workflows: the order of their
 * main parts, a blank line between steps, and a full sentence as the title of
 * each step.
 */

import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';

const WORKFLOWS = new URL('../.github/workflows/', import.meta.url);

/** The order of the main parts of a workflow. */
const MAIN_PARTS = ['name', 'on', 'permissions', 'env', 'jobs'];

/**
 * A step that starts with its title: a capital letter first, and punctuation
 * at the end.
 */
const SENTENCE_TITLE = /^\s*- name: (["']?)[A-Z].*[.!?]\1$/;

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

for (const file of readdirSync(WORKFLOWS)) {
  if (!/\.ya?ml$/.test(file)) {
    continue;
  }
  const text = readFileSync(new URL(file, WORKFLOWS), 'utf8');
  const lines = text.split(/\r?\n/);
  const steps = findSteps(lines);

  test(`${file} has its main parts in order`, () => {
    const parts = lines.map((line) => line.match(/^([\w-]+):/)?.[1])
                      .filter((part) => part);
    assert.deepEqual(parts, MAIN_PARTS.filter((part) => parts.includes(part)));
  });

  test(`${file} has a blank line between steps`, () => {
    for (const step of steps) {
      assert.ok(
          hasRoomAbove(lines, step), `Add a blank line above line ${step + 1}`);
    }
  });

  test(`${file} has a sentence as the title of each step`, () => {
    for (const step of steps) {
      assert.match(
          lines[step], SENTENCE_TITLE,
          `Start line ${step + 1} with a name that is a full sentence`);
    }
  });
}
