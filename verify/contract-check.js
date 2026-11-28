import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed += 1;
    console.log(`PASS: ${message}`);
  } else {
    failed += 1;
    console.error(`FAIL: ${message}`);
  }
}

const staffPath = path.join(root, 'src/components/pages/StaffPage.tsx');
const staffSrc = fs.readFileSync(staffPath, 'utf8');

assert(
  staffSrc.includes('复制状态链接'),
  'StaffPage.tsx must include a 「复制状态链接」 button',
);
assert(
  staffSrc.includes('window.location.origin') && staffSrc.includes('/status?booking='),
  'StaffPage.tsx must build the status link dynamically with window.location.origin',
);
assert(
  !/https?:\/\/[^'"`\s]+\/status\?booking=/.test(staffSrc),
  'StaffPage.tsx must not hardcode a domain in the status link',
);

const statusPath = path.join(root, 'src/components/pages/StatusPage.tsx');
const statusSrc = fs.readFileSync(statusPath, 'utf8');
assert(
  statusSrc.includes('booking.progress') && statusSrc.includes('durationMinutes'),
  'StatusPage.tsx must estimate completion time using booking.progress and durationMinutes',
);
assert(
  statusSrc.includes('STORE_INFO') && !statusSrc.includes('复制状态链接'),
  'StatusPage.tsx must show store contact info instead of the bottom copy-link button',
);

console.log(`\nContract check: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);