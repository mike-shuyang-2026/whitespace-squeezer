const fs = require("fs");

const input = fs.readFileSync(process.argv[2]);
const output = Buffer.allocUnsafe(input.length);
let write = 0;
let pendingSpace = false;
let lineHasContent = false;

const length = input.length;
for (let read = 0; read < length; read++) {
  const byte = input[read];
  if (byte === 32 || byte === 9) {
    if (lineHasContent) pendingSpace = true;
  } else if (byte === 10) {
    pendingSpace = false;
    lineHasContent = false;
    output[write++] = 10;
  } else {
    if (pendingSpace) {
      output[write++] = 32;
      pendingSpace = false;
    }
    lineHasContent = true;
    output[write++] = byte;
  }
}

process.stdout.write(output.subarray(0, write));
