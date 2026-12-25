const fs = require("fs");
const buf = fs.readFileSync(process.argv[2]);
const out = Buffer.allocUnsafe(buf.length);
let o = 0, pending = false, has = false;
for (let i = 0; i < buf.length; i++) {
  const c = buf[i];
  if (c === 10) { out[o++] = 10; pending = false; has = false; }
  else if (c === 32 || c === 9) { if (has) pending = true; }
  else {
    if (pending) { out[o++] = 32; pending = false; }
    out[o++] = c; has = true;
  }
}
process.stdout.write(out.subarray(0, o));
