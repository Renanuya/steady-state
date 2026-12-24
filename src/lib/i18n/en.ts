import { core } from './en/core.ts';
import { help } from './en/help.ts';
import { pages } from './en/pages.ts';
import { science } from './en/science.ts';
import { sessionText } from './en/sessions.ts';

// The complete catalogue, for types, tools and tests. App code must not import its
// value: that would put every page's text into the shell bundle.
export const en = { ...core, ...help, ...pages, ...science, ...sessionText } as const;
