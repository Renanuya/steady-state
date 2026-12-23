import { mythReferences } from './references/myths.ts';
import { scienceReferences } from './references/science.ts';
import { sessionReferences } from './references/sessions.ts';

export const references = [...sessionReferences, ...scienceReferences, ...mythReferences];
