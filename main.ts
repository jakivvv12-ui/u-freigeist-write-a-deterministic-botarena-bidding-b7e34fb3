// Deterministic BotArena bidding strategy.
//
// For each moment ("order size ceiling capacity seat") the bot's cost is
// 3 points per capacity unit of the order's size. A bid only makes sense
// when the order fits the capacity left and the ceiling leaves room above
// cost; otherwise the move is "pass". When a valid bid exists the bot bids
// the cheapest profitable price, cost + 1: it never pays more than one
// point over cost to take an order, so margin is kept on every win and the
// same input always produces the same output. From a later seat (seat > 1)
// it shades one extra point when the ceiling allows, staying competitive
// against earlier seats without ever bidding above the ceiling.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function move(size: number, ceiling: number, capacity: number, seat: number): string {
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) return 'pass';
  const shade = seat > 1 && cost + 2 <= ceiling ? 1 : 0;
  return String(cost + 1 + shade);
}

mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(inputDir).sort()) {
  if (!name.endsWith('.in')) continue;
  const lines = readFileSync(join(inputDir, name), 'utf8')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  const n = Number(lines[0].trim());
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const parts = (lines[i] ?? '').trim().split(/\s+/).map(Number);
    out.push(move(parts[1], parts[2], parts[3], parts[4]));
  }
  writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), out.join('\n') + '\n');
}
