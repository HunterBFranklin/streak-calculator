// Hunter B. Franklin
// CS361-400, Spring 2026

// Streak Calculator Microservice, Big Pool (A9)

// Manual test client for streak-calculator.
// Usage: 'node server.js' first, then 'node streakClient.js [port]'.

const http = require('http');
const PORT = process.argv[2] || 3004;

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(
      { hostname: 'localhost', port: PORT, path, method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } },
      res => {
        let raw = '';
        res.on('data', chunk => (raw += chunk));
        res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(raw) }));
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function daysAgo(n) {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

async function run() {
  console.log(`\n=== streak-calculator test client (port ${PORT}) ===\n`);

  console.log('1. Active 3-day streak:');
  const r1 = await post('/streak', { events: [{ timestamp: daysAgo(2) }, { timestamp: daysAgo(1) }, { timestamp: daysAgo(0) }] });
  console.log(`   Status: ${r1.status} | Response: ${JSON.stringify(r1.body)}`);

  console.log('\n2. Empty events list:');
  const r2 = await post('/streak', { events: [] });
  console.log(`   Status: ${r2.status} | Response: ${JSON.stringify(r2.body)}`);

  console.log('\n3. Gap in streak (longest=3, current=2):');
  const r3 = await post('/streak', { events: [
    { timestamp: daysAgo(10) }, { timestamp: daysAgo(9) }, { timestamp: daysAgo(8) },
    { timestamp: daysAgo(1) },  { timestamp: daysAgo(0) },
  ]});
  console.log(`   Status: ${r3.status} | Response: ${JSON.stringify(r3.body)}`);

  console.log('\n4. Invalid events (400 expected):');
  const r4 = await post('/streak', { events: 'not-an-array' });
  console.log(`   Status: ${r4.status} | Response: ${JSON.stringify(r4.body)}`);

  console.log('\n=== Done ===\n');
}

run().catch(err => {
  console.error('Client error:', err.message);
  console.error('Is the server running? Start it with: node server.js');
  process.exit(1);
});