// Hunter B. Franklin
// CS361-400, Spring 2026

// Streak Calculator Microservice, Big Pool (A9)

const request = require('supertest');
const { app, calculateStreaks } = require('./streakService');

// Returns an ISO timestamp for N days ago, anchored at noon UTC.
function daysAgo(n) {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

describe('POST /streak', () => {
  test('returns 200 with all three metric fields for valid events', async () => {
    const events = [{ timestamp: daysAgo(2) }, { timestamp: daysAgo(1) }, { timestamp: daysAgo(0) }];
    const res = await request(app).post('/streak').send({ events });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('current_streak');
    expect(res.body).toHaveProperty('longest_streak');
    expect(res.body).toHaveProperty('last_active');
    expect(typeof res.body.current_streak).toBe('number');
    expect(typeof res.body.longest_streak).toBe('number');
  });

  test('returns current_streak of 0 for empty event list', async () => {
    const res = await request(app).post('/streak').send({ events: [] });
    expect(res.status).toBe(200);
    expect(res.body.current_streak).toBe(0);
  });

  test('last_active is a YYYY-MM-DD string', async () => {
    const res = await request(app).post('/streak').send({ events: [{ timestamp: daysAgo(0) }] });
    expect(res.status).toBe(200);
    expect(res.body.last_active).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('returns 400 for non-array events', async () => {
    const res = await request(app).post('/streak').send({ events: 'invalid' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  test('returns 400 for invalid timestamp', async () => {
    const res = await request(app).post('/streak').send({ events: [{ timestamp: 'not-a-date' }] });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  test('longest_streak is 1 for a single event', async () => {
    const res = await request(app).post('/streak').send({ events: [{ timestamp: daysAgo(0) }] });
    expect(res.status).toBe(200);
    expect(res.body.longest_streak).toBe(1);
  });

  test('correctly identifies a 3-day streak', async () => {
    const events = [{ timestamp: daysAgo(2) }, { timestamp: daysAgo(1) }, { timestamp: daysAgo(0) }];
    const res = await request(app).post('/streak').send({ events });
    expect(res.body.current_streak).toBe(3);
    expect(res.body.longest_streak).toBe(3);
  });

  test('current streak resets after a gap', async () => {
    // Days -10/-9/-8 are the longest run (3); days -1/0 are the current run (2).
    const events = [
      { timestamp: daysAgo(10) }, { timestamp: daysAgo(9) }, { timestamp: daysAgo(8) },
      { timestamp: daysAgo(1) },  { timestamp: daysAgo(0) },
    ];
    const res = await request(app).post('/streak').send({ events });
    expect(res.body.current_streak).toBe(2);
    expect(res.body.longest_streak).toBe(3);
  });

  test('current streak is 0 if last event was more than 1 day ago', async () => {
    const events = [{ timestamp: daysAgo(5) }, { timestamp: daysAgo(4) }];
    const res = await request(app).post('/streak').send({ events });
    expect(res.body.current_streak).toBe(0);
  });

  test('deduplicates multiple events on the same day', async () => {
    const base = daysAgo(0);
    const events = [{ timestamp: base }, { timestamp: base }, { timestamp: daysAgo(1) }];
    const res = await request(app).post('/streak').send({ events });
    expect(res.body.current_streak).toBe(2);
  });

  test('handles 100 concurrent requests without errors', async () => {
    const events = [{ timestamp: daysAgo(0) }];
    const results = await Promise.all(
      Array.from({ length: 100 }, () => request(app).post('/streak').send({ events }))
    );
    results.forEach(res => {
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('current_streak');
    });
  });
});

describe('calculateStreaks (unit)', () => {
  test('returns zeros for empty input', () => {
    expect(calculateStreaks([])).toEqual({ current_streak: 0, longest_streak: 0, last_active: null });
  });

  test('returns zeros for null input', () => {
    expect(calculateStreaks(null)).toEqual({ current_streak: 0, longest_streak: 0, last_active: null });
  });
});

describe('GET /health', () => {
  test('returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});