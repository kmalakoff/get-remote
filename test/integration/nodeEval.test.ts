import assert from 'assert';
import { execFile } from 'child_process';
import fs from 'fs';
import get from 'get-remote';
import os from 'os';
import path from 'path';
import url from 'url';

import { startServer, type TestServer } from '../lib/server.ts';

// `node -e` defines require and __filename as globals, which a dual build must not mistake for its own CJS module scope
const __dirname = path.dirname(typeof __filename !== 'undefined' ? __filename : url.fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..', '..');
const nodeVersion = process.versions.node.split('.');
const major = +nodeVersion[0];
const minor = +nodeVersion[1];
const canImportESM = major > 13 || (major === 13 && minor >= 2) || (major === 12 && minor >= 17);

let served = '';

function expectedValue(callback: (err: Error | null, value?: string) => void) {
  get(served).stream((err, stream) => {
    if (err || !stream) return callback(err || new Error('no stream'));
    let text = '';
    stream.on('data', (chunk: Buffer | string) => {
      text += chunk;
    });
    stream.on('end', () => callback(null, text));
  });
}

function evalScript(script: string, cwd: string, callback: (err?: Error) => void, cleanup?: () => void) {
  expectedValue((err, expected) => {
    if (err) return callback(err);
    const env = { ...process.env, PB_URL: served };
    execFile(process.execPath, ['-e', script], { cwd, env, encoding: 'utf8' } as object, (execErr, stdout, stderr) => {
      try {
        if (execErr) return callback(new Error(`${execErr.message}\n${stderr}`));
        assert.equal(String(stdout).trim().split('\n').pop(), expected);
        callback();
      } catch (e) {
        callback(e as Error);
      } finally {
        if (cleanup) cleanup();
      }
    });
  });
}

const BODY = "m.default(process.env.PB_URL).stream(function (err, stream) { if (err) throw err; var text = ''; stream.on('data', function (chunk) { text += chunk; }); stream.on('end', function () { console.log(text); }); });";

describe('node -e', () => {
  let server: TestServer;

  before((done) => {
    startServer({ '/redirect': { redirect: '/hello.txt' }, '*': { body: 'hello' } }, (err, started) => {
      if (err || !started) return done(err || new Error('no server'));
      server = started;
      served = server.url('/redirect');
      done();
    });
  });

  after((done) => {
    server.stop(done);
  });

  it('cjs build by name', (done) => {
    evalScript(`var m = require('get-remote'); ${BODY}`, root, done);
  });

  if (!canImportESM) return;

  it('esm build by name', (done) => {
    evalScript(`import('get-remote').then(function (m) { ${BODY} })`, root, done);
  });

  it('esm build from a directory with no node_modules above it', (done) => {
    // the eval's global require resolves from the cwd, so the cwd must be outside this repository
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'get-remote-'));
    const specifier = url.pathToFileURL(path.join(root, 'dist/esm/index.js')).href;
    evalScript(`import(${JSON.stringify(specifier)}).then(function (m) { ${BODY} })`, cwd, done, () => {
      fs.rmdirSync(cwd);
    });
  });
});
