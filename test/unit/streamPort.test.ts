import assert from 'assert';
import get from 'get-remote';

import { startServer, type TestServer } from '../lib/server.ts';

describe('stream honors the port in the URL', () => {
  let server: TestServer;
  let port: number;

  before((done) => {
    startServer({ '*': { headers: { 'Content-Type': 'text/plain' }, body: 'hello' } }, (err, started) => {
      if (err || !started) return done(err || new Error('no server'));
      server = started;
      port = started.port;
      done();
    });
  });

  after((done) => {
    server.stop(done);
  });

  it('reaches a server on a non-default port', (done) => {
    get(`http://127.0.0.1:${port}/file.txt`).stream((err, stream) => {
      if (err || !stream) return done(err ?? new Error('No stream'));
      let body = '';
      stream.on('data', (chunk: Buffer) => {
        body += chunk.toString();
      });
      stream.on('end', () => {
        assert.equal(body, 'hello');
        done();
      });
    });
  });
});
