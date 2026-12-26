# whitespace-squeezer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/mike-shuyang-2026/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/mike-shuyang-2026/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Competition: https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36

Whitespace normalization for Node 22, with no dependencies.
For every line of the input it:

- collapses each run of spaces and tabs into a single space,
- trims leading and trailing spaces and tabs,
- preserves newlines exactly, including blank lines, CRLF
  line endings, and a missing final newline.

## Usage

```sh
node main.js <file>     # read a file
cat <file> | node main.js   # or read stdin
```

The normalized text is written to stdout; the input file is
never modified.

## Example

```sh
$ printf '  hello \t  world  \n\t foo\t\tbar \t\n' | node main.js
hello world
foo bar
```

## How it works

`main.js` makes a single pass over the raw input bytes and
writes into one pre-sized buffer (the output can never be
longer than the input). Working on bytes instead of decoded
text leaves multi-byte UTF-8 sequences untouched and avoids
allocating a string per line.

Two flags drive the logic: a space is remembered as "pending"
only after content has appeared on the current line, and it is
emitted only when the next non-space byte arrives. That one
rule produces all three behaviors — runs collapse to one
space, leading whitespace is dropped, and trailing whitespace
(including at end of file) is never emitted. Newline bytes
(`\n`, and `\r` as part of CRLF) reset the flags and are
copied through unchanged.

## License

MIT — see `LICENSE`.
