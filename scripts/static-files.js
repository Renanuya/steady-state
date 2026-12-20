import { copyFileSync } from 'node:fs';

// Static hosts serve this document at arbitrary missing paths.
copyFileSync('build/404/index.html', 'build/404.html');
copyFileSync('node_modules/@fontsource/ibm-plex-mono/LICENSE', 'build/ibm-plex-mono-LICENSE.txt');
