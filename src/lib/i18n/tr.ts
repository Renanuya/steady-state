import type { Messages } from './index';
import { core } from './tr/core';
import { help } from './tr/help';
import { pages } from './tr/pages';
import { science } from './tr/science';
import { sessionText } from './tr/sessions';

// Loaded on demand and in one piece. Each part lists every key of its English file.
export const tr: Messages = { ...core, ...help, ...pages, ...science, ...sessionText };
