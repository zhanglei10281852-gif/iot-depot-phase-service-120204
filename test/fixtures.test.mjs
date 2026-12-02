import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = async name => JSON.parse(await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8'));

const site = await read('site.json');
const shift = await read('shift.json');
test('夜班资料的枪口与支路可以对应', () => {
  const feeders = new Set(site.feeder.map(f => f.id));
  const plugs = new Set(site.chargers.map(c => c.id));
  for (const plug of site.chargers) {
    assert(feeders.has(plug.feeder));
    assert(plug.phases.every(p => site.phases.includes(p)));
    assert.equal((plug.maxA - plug.minA) % plug.stepA, 0);
  }
  for (const request of [...shift.existing, shift.boardRequest]) {
    assert(request.allowed.every(id => plugs.has(id)));
    if (request.plug) assert(request.allowed.includes(request.plug));
  }
  assert(shift.wire.every(frame => plugs.has(frame.from)));
});
test('资料保留未确认区间以及同次启动内的表计绕回', () => {
  const ack = shift.wire.find(frame => frame.kind === 'as-applied');
  const reduction = shift.loads.find(item => item.capA);
  assert(reduction.slot * site.slotSeconds < ack.expires);
  const meter = shift.wire.filter(frame => frame.kind === 'meter');
  assert.equal(new Set(meter.map(frame => frame.boot)).size, 1);
  assert(meter[0].counterWh > meter[1].counterWh);
  assert(meter[1].seq > meter[2].seq);
});
const extra = await read('regional-shift.json');
test('附加运行资料中的设备和时间可相互核对', () => {
  assert.equal(extra.sites.length, 2);
  const hold = extra.events.find(event => event.kind === 'hold');
  const arrive = extra.events.find(event => event.kind === 'arrival');
  assert.equal(hold.request, arrive.request);
  assert(extra.request.arrivalDeadline < arrive.t && arrive.t < hold.until);
  assert(extra.routes.every(route => route.coldWh[1] >= route.normalWh[1]));
});
