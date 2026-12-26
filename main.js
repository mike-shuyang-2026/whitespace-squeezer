// whitespace-squeezer — Node 22
//
// Normalizes whitespace in a text file:
//   * collapses every run of spaces/tabs into a single space,
//   * trims leading and trailing spaces/tabs on each line,
//   * preserves newlines exactly (blank lines and a missing
//     final newline included).
//
// Usage: node main.js <file>   (or pipe text via stdin)
//
// Implementation: a single pass over the raw bytes. Working on
// bytes (not decoded text) keeps multi-byte UTF-8 sequences
// untouched and avoids allocating per-line strings. A space is
// only emitted once the next non-space byte on the same line is
// seen ("pendingSpace"), which gives collapsing and trailing
// trim for free; spaces before any content on a line are dropped
// ("lineHasContent"), which gives leading trim.

"use strict";

const fs = require("fs");

const SPACE = 32; // ' '
const TAB = 9; // '\t'
const NEWLINE = 10; // '\n'
const CARRIAGE_RETURN = 13; // '\r' (part of a CRLF line ending)

// Read the named file, or stdin (fd 0) when no file is given.
const input = fs.readFileSync(process.argv[2] ?? 0);

// Output can never be longer than the input, so one pre-sized
// buffer is enough; `write` tracks how much of it is used.
const output = Buffer.allocUnsafe(input.length);
let write = 0;
let pendingSpace = false;
let lineHasContent = false;

for (let read = 0; read < input.length; read++) {
  const byte = input[read];

  if (byte === SPACE || byte === TAB) {
    // Remember at most one space, and only mid-line.
    if (lineHasContent) pendingSpace = true;
  } else if (byte === NEWLINE || byte === CARRIAGE_RETURN) {
    // End of line: any pending space was trailing, drop it.
    // The line ending itself is preserved exactly, so CRLF
    // input stays CRLF and LF input stays LF.
    pendingSpace = false;
    lineHasContent = false;
    output[write++] = byte;
  } else {
    if (pendingSpace) {
      output[write++] = SPACE;
      pendingSpace = false;
    }
    lineHasContent = true;
    output[write++] = byte;
  }
}

// A pending space at EOF was trailing whitespace on the last
// line, so it is simply never flushed.
process.stdout.write(output.subarray(0, write));
