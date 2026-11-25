const { copyFileSync, mkdirSync } = require('node:fs');
const { dirname, resolve } = require('node:path');

const source = resolve(__dirname, '../src/modules/media/file-type-compat.cjs');
const destination = resolve(__dirname, '../dist/src/modules/media/file-type-compat.cjs');

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(source, destination);
