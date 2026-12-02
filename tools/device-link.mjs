import { createConnection } from 'node:net';
import process from 'node:process';

const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  process.stderr.write('请指定本机 TCP 端口。\n');
  process.exitCode = 2;
} else {
  const socket = createConnection({ host: '127.0.0.1', port });
  process.stdin.pipe(socket);
  socket.pipe(process.stdout);
  socket.on('close', () => process.stdin.pause());
  socket.on('error', error => {
    process.stderr.write('本地设备链接断开（' + error.code + '）。\n');
    process.exitCode = 1;
  });
}
