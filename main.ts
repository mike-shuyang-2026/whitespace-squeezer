#!/usr/bin/env node
'use strict';
// Whitespace Squeezer: collapse space/tab runs to one space, trim each line.
// Single-pass byte scanner, stdlib only. UTF-8 bytes other than 0x20 (space),
// 0x09 (tab) and 0x0A (\n) pass through untouched, so multi-byte characters
// are preserved byte-exactly and newlines are neither added nor removed.
// Input is the file named by argv[2], or stdin when argv[2] is '-'.
//
// Output is compacted in place in the input buffer: the write index never
// passes the read index (a pending space is only emitted once a space/tab
// byte has already been skipped), so no second buffer is allocated.
const fs = require('node:fs');

const path = process.argv[2];
if (path === undefined) {
  process.stderr.write('usage: node main.ts <file|->\n');
  process.exitCode = 1;
} else {
  let buf;
  try {
    buf = path === '-' ? fs.readFileSync(0) : fs.readFileSync(path);
  } catch (err) {
    process.stderr.write(`error: cannot read ${path}: ${err.message}\n`);
    process.exitCode = 1;
    buf = null;
  }
  if (buf !== null) {
    const n = buf.length;
    let o = 0; // write index
    let has = 0; // current line already has content
    let pending = 0; // a space/tab run follows content; emit one space if more content comes
    for (let i = 0; i < n; i++) {
      const b = buf[i];
      if (b > 0x20) { // fast path: ordinary text + all UTF-8 continuation/lead bytes
        if (pending) {
          buf[o++] = 0x20;
          pending = 0;
        }
        buf[o++] = b;
        has = 1;
      } else if (b === 0x20 || b === 0x09) { // space / tab
        if (has) pending = 1;
      } else if (b === 0x0a) { // \n: keep it, drop pending space, reset line
        pending = 0;
        has = 0;
        buf[o++] = 0x0a;
      } else { // any other control byte: content, pass through
        if (pending) {
          buf[o++] = 0x20;
          pending = 0;
        }
        buf[o++] = b;
        has = 1;
      }
    }
    // Trailing pending space is simply never emitted (line trim, and no
    // trailing newline is invented for a final unterminated line).
    let written = 0;
    while (written < o) {
      written += fs.writeSync(1, buf, written, o - written);
    }
  }
}
