/**
 * @fileoverview Writes the test results as Markdown, for the summary page of a
 * run on GitHub.
 */

import {basename} from 'node:path';

/**
 * Makes a text safe to put in a table cell.
 * @param {string} text
 * @return {string}
 */
function escapeCell(text) {
  return text.replace(/[\\|<>`*_[\]]/g, '\\$&').replace(/\s+/g, ' ');
}

/**
 * Turns the events of a test run into Markdown.
 * @param {!AsyncIterable<!Object>} source
 * @yield {string}
 */
export default async function* summaryReporter(source) {
  const files = new Map();
  const failures = [];
  let testCount = 0;
  for await (const {type, data} of source) {
    if (type !== 'test:pass' && type !== 'test:fail') {
      continue;
    }
    const file = basename(data.file || data.name);
    const isPassed = type === 'test:pass';
    testCount++;
    files.set(file, [...files.get(file) || [], {...data, isPassed}]);
    if (!isPassed) {
      const error = data.details.error;
      failures.push({file, name: data.name, error: error.cause || error});
    }
  }

  const isAllPassed = testCount > 0 && !failures.length;
  yield `## ${isAllPassed ? '✅' : '❌'} ${testCount - failures.length} of ${
      testCount} tests passed\n\n`;
  if (failures.length) {
    yield '| Failed test | File | Reason |\n| --- | --- | --- |\n';
    for (const {file, name, error} of failures) {
      const reason = escapeCell(String(error.message || error));
      yield `| ${escapeCell(name)} | ${file} | ${reason} |\n`;
    }
    yield '\n';
  }
  for (const [file, tests] of files) {
    const passCount = tests.filter((test) => test.isPassed).length;
    yield `<details><summary>${file}: ${passCount} of ${
        tests.length} passed</summary>\n\n`;
    yield '| | Test | Time |\n| --- | --- | ---: |\n';
    for (const {name, isPassed, details} of tests) {
      yield `| ${isPassed ? '✅' : '❌'} | ${escapeCell(name)} | ${
          details.duration_ms.toFixed(1)} ms |\n`;
    }
    yield '\n</details>\n\n';
  }
}
