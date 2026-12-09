const { spawnSync } = require('node:child_process');
const path = require('node:path');

for (const file of ['offline.cjs', 'menu.cjs', 'events.cjs', 'culinary.cjs', 'input.cjs', 'signature.cjs', 'alley.cjs', 'inn.cjs', 'flood.cjs', 'pottery.cjs', 'ferry.cjs']) {
  const result = spawnSync(process.execPath, [path.join(__dirname, '../tests', file)], {
    stdio: 'inherit'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
