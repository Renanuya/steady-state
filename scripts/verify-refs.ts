import { references } from '../src/content/references.ts';
import { verifyReference } from '../src/content/verify.ts';

let failures = 0;
for (const ref of references) {
  const label = `${ref.id} ${ref.doi}`;
  try {
    await verifyReference(ref);
    process.stdout.write(`OK   ${label}\n`);
  } catch (error) {
    failures++;
    process.stderr.write(`FAIL ${label} · ${error instanceof Error ? error.message : error}\n`);
  }
}

process.stdout.write(`${references.length - failures}/${references.length} DOI titles matched.\n`);
if (failures) process.exitCode = 1;
