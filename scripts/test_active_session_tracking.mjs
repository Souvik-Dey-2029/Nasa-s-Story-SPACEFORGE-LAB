/**
 * Automated Verification Script for Sentinel Active Session Tracking & Synchronization
 */

import {
  recordMonitoredSession,
  syncActiveSessionsFromStorage,
  flushActiveSessionsToStorage,
  pruneExpiredSessions,
  getSentinelStats,
  ACTIVE_SESSION_TTL_MS,
} from './sentinelBackendService.ts';
import { getStorageAdapter } from './sentinelStorage.ts';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runSessionAuditTests() {
  console.log('================================================================');
  console.log('SENTINEL ACTIVE SESSION TRACKING & PERSISTENCE VERIFICATION');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, name, details = '') {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] ${name}`);
    } else {
      console.error(`  [FAIL] ${name} - ${details}`);
    }
  }

  const storage = getStorageAdapter();
  console.log(`[Storage Adapter]: ${storage.name} (isCloud: ${storage.isCloud})\n`);

  // Clear existing test sessions from storage
  await storage.set('sentinel_active_sessions', {});

  // 1. Initial State
  const initialStats = await getSentinelStats();
  assert(
    typeof initialStats.activeSessionsTracked === 'number',
    '1. Initial getSentinelStats returns numeric activeSessionsTracked',
    `Value: ${initialStats.activeSessionsTracked}`
  );

  // 2. Register first laptop session
  const laptop1Sid = `ses_laptop1_${Date.now()}`;
  recordMonitoredSession(laptop1Sid, '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
  await sleep(100);

  const statsAfterLaptop1 = await getSentinelStats();
  assert(
    statsAfterLaptop1.activeSessionsTracked >= 1,
    '2. First laptop session increments activeSessionsTracked to 1',
    `Active count: ${statsAfterLaptop1.activeSessionsTracked}`
  );

  // 3. Repeated heartbeats from same session ID must NOT create duplicates
  for (let i = 0; i < 5; i++) {
    recordMonitoredSession(laptop1Sid, '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
  }
  await flushActiveSessionsToStorage();
  await sleep(50);

  const statsAfterRepeatedHeartbeats = await getSentinelStats();
  assert(
    statsAfterRepeatedHeartbeats.activeSessionsTracked === statsAfterLaptop1.activeSessionsTracked,
    '3. Repeated heartbeats from the same session ID do NOT increment count',
    `Expected: ${statsAfterLaptop1.activeSessionsTracked}, Actual: ${statsAfterRepeatedHeartbeats.activeSessionsTracked}`
  );

  // 4. Register second distinct laptop session
  const laptop2Sid = `ses_laptop2_${Date.now()}`;
  recordMonitoredSession(laptop2Sid, '192.168.1.60', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)');
  await flushActiveSessionsToStorage();
  await sleep(50);

  const statsAfterLaptop2 = await getSentinelStats();
  assert(
    statsAfterLaptop2.activeSessionsTracked === statsAfterLaptop1.activeSessionsTracked + 1,
    '4. Second distinct laptop session increments activeSessionsTracked by exactly 1',
    `Expected: ${statsAfterLaptop1.activeSessionsTracked + 1}, Actual: ${statsAfterLaptop2.activeSessionsTracked}`
  );

  // 5. Shared persistent storage verification
  const storedSessions = await storage.get('sentinel_active_sessions');
  assert(
    storedSessions && storedSessions[laptop1Sid] && storedSessions[laptop2Sid],
    '5. Both sessions are persisted in shared storage (Upstash / local adapter)',
    `Stored keys: ${storedSessions ? Object.keys(storedSessions).join(', ') : 'none'}`
  );

  assert(
    storedSessions && storedSessions[laptop1Sid]?.requestCount >= 6,
    '6. Repeated heartbeats correctly incremented session requestCount',
    `Laptop 1 request count: ${storedSessions?.[laptop1Sid]?.requestCount}`
  );

  // 7. Pruning expired sessions (>5 minutes)
  const testMap = new Map();
  const now = Date.now();
  testMap.set('active_session', { sessionId: 'active_session', lastSeen: now - 30000 }); // 30s ago
  testMap.set('expired_session_1', { sessionId: 'expired_session_1', lastSeen: now - (ACTIVE_SESSION_TTL_MS + 5000) }); // 5 min 5s ago
  testMap.set('expired_session_2', { sessionId: 'expired_session_2', lastSeen: now - (ACTIVE_SESSION_TTL_MS + 60000) }); // 6 min ago

  const pruned = pruneExpiredSessions(testMap, now);
  assert(
    pruned === true && testMap.size === 1 && testMap.has('active_session'),
    '7. pruneExpiredSessions correctly deletes sessions older than 5 minutes while retaining active ones',
    `Remaining size: ${testMap.size}`
  );

  // 8. Storage synchronization reconciles state
  const syncedCount = await syncActiveSessionsFromStorage();
  assert(
    syncedCount >= 2,
    '8. syncActiveSessionsFromStorage reconciles active sessions from storage across invocations',
    `Synced count: ${syncedCount}`
  );

  console.log('\n================================================================');
  console.log(`SESSION AUDIT COMPLETED: ${passed} / ${total} PASSED (${total - passed} FAILED)`);
  console.log('================================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runSessionAuditTests().catch((err) => {
  console.error('Fatal error during test:', err);
  process.exit(1);
});
