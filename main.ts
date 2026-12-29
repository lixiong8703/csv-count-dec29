import { readdirSync, readFileSync, writeFileSync } from "fs";

const input = process.env.MAKEFUN_INPUT_DIR || "/input";
const output = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(input)[0];
const data = readFileSync(input + "/" + name);

// One linear scan over the raw bytes. In UTF-8 every byte of a
// multi-byte character is 128 or more, so it can never be mistaken
// for a line feed (10), a double quote (34) or a comma (44), and
// characters such as a byte order mark or NUL need no special case.
const counts = [];
let fields = 1;
let quoted = false;
for (let index = 0; index < data.length; index++) {
  const byte = data[index];
  if (byte === 10) {
    counts.push(fields);
    fields = 1;
    quoted = false;
  } else if (byte === 34) {
    if (quoted && data[index + 1] === 34) {
      index++;
    } else {
      quoted = !quoted;
    }
  } else if (byte === 44 && !quoted) {
    fields++;
  }
}
// The brief ends every line with a line feed, so nothing follows
// the last one; if a file ever lacked that final line feed, its
// last line still counts, while an empty file has no lines at all.
if (data.length && data[data.length - 1] !== 10) {
  counts.push(fields);
}
writeFileSync(output + "/" + name.slice(0, -2) + "out",
  counts.length ? counts.join("\n") + "\n" : "");
