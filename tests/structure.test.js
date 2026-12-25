/**
 * @fileoverview Checks that the gameplay and the drawing stay apart. The
 * gameplay changes the state, and the drawing and the page only show it.
 */

import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';

const SCRIPT_FOLDER = new URL('../assets/js/', import.meta.url);

/** The files that need a page to work, apart from those in draw/. */
const PAGE_FILES = ['controls.js', 'interface.js', 'main.js', 'page.js'];

/**
 * Finds every file that a file needs, also through other files.
 * @param {string} file A path in the folder of the scripts.
 * @param {!Set<string>=} found
 * @return {!Set<string>}
 */
function findImports(file, found = new Set()) {
  const url = new URL(file, SCRIPT_FOLDER);
  for (const [, path] of readFileSync(url, 'utf8')
           .matchAll(/^import .* from '(.+)';$/gm)) {
    const imported =
        new URL(path, url).pathname.slice(SCRIPT_FOLDER.pathname.length);
    if (!found.has(imported)) {
      found.add(imported);
      findImports(imported, found);
    }
  }
  return found;
}

test('the gameplay does not depend on the drawing or the page', () => {
  const imports = [...findImports('gameplay.js')];
  assert.ok(imports.includes('physics.js'), 'no imports were found');
  assert.deepEqual(
      imports.filter(
          (file) => file.startsWith('draw/') || PAGE_FILES.includes(file)),
      []);
});

test('the drawing does not depend on the gameplay', () => {
  for (const file of readdirSync(new URL('draw/', SCRIPT_FOLDER))) {
    assert.ok(
        !findImports(`draw/${file}`).has('gameplay.js'),
        `draw/${file} needs gameplay.js`);
  }
});
