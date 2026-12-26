# Whitespace Squeezer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/mike-shuyang-2026/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/mike-shuyang-2026/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)


Bounty: https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36

Fastest Node.js 22 entry: squeezes whitespace in a UTF-8 text file
(0-50 MB, `\n` line endings) and writes the result to stdout.

## Usage

```sh
node main.js <file> > squeezed.txt
```

One CLI argument: the path of the input file.

## Rules

- Every run of spaces/tabs collapses to a single space.
- Each line is trimmed (leading/trailing spaces and tabs removed).
- Empty lines stay empty lines.
- No newline is added or removed, and no trailing newline is added:
  the output has exactly as many `\n` bytes as the input.
- All other bytes pass through unchanged, so UTF-8 text is preserved
  byte-exactly.

Example (`␣` = space, `⇥` = tab):

```text
␣␣hello⇥⇥world␣␣\n\n␣␣␣\nbye
```

becomes

```text
hello␣world\n\n\nbye
```

## How it works

Standard library only, no dependencies. The file is read once with
`fs.readFileSync`, then a single-pass byte scanner walks the buffer
once: bytes above `0x20` (including every byte of a multi-byte UTF-8
character) take the fast path straight to the output, space/tab bytes
only set a "pending space" flag that is emitted if real content
follows on the same line, and `\n` is copied through while resetting
the per-line state. Output is compacted in place in the same buffer
(the write index never passes the read index), so there is no second
allocation, and the result is written with `fs.writeSync`.

## License

MIT, see [LICENSE](LICENSE).