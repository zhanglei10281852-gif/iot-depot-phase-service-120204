import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

test('本地链接能传输结构化帧并正常关闭设备连接', async t => {
  const server = createServer({ allowHalfOpen: true });
  server.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const accepted = once(server, 'connection');
  const program = fileURLToPath(new URL('../tools/device-link.mjs', import.meta.url));
  const child = spawn(process.execPath, [program, String(server.address().port)]);
  t.after(() => {
    if (child.exitCode === null) child.kill();
  });
  const closed = once(child, 'close');
  const [socket] = await accepted;
  t.after(() => socket.destroy());
  const frame = '{"device":"演练设备","seq":1}';
  const reply = '{"kind":"接收确认","seq":1}\n';
  const received = [];
  const message = new Promise(resolve => {
    socket.on('data', chunk => {
      received.push(chunk);
      const buffer = Buffer.concat(received);
      if (buffer.includes(10)) {
        socket.end(reply, 'utf8');
        resolve(buffer.toString('utf8'));
      }
    });
  });
  child.stdin.end(frame + '\n', 'utf8');
  assert.equal(await message, frame + '\n');
  const output = [];
  for await (const chunk of child.stdout) output.push(chunk);
  assert.equal(Buffer.concat(output).toString('utf8'), reply);
  const [code] = await closed;
  assert.equal(code, 0);
});
