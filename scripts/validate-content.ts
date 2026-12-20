import { catalogSchema } from '../src/content/schema.ts';
import { references } from '../src/content/references.ts';
import { sessions } from '../src/content/sessions.ts';

const result = catalogSchema.safeParse({ references, sessions });
if (!result.success) {
  for (const issue of result.error.issues) {
    process.stderr.write(`${issue.path.join('.')}: ${issue.message}\n`);
  }
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Validated ${sessions.length} sessions and ${references.length} references.\n`
  );
}
