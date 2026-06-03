# Streak Calculator Microservice

## ```Owner:``` Hunter Franklin

### Description:
A microservice that accepts a history of timestamped completion events and returns streak metrics such as current streak, longest streak, and last active date. It can be integrated into any application that tracks repeated user actions or behavior over time.

### Use Case: 
Plug into any application that tracks repeated user actions over time to surface consecutive-day streaks without implementing the logic yourself.

## Setup
```bash
npm install
npm test
node server.js  # port 3004.
```
 
## `POST /streak`
```js
fetch('http://localhost:3001/streak', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    events: [
      { timestamp: '2025-06-01T12:00:00Z' },
      { timestamp: '2025-06-02T12:00:00Z' },
    ]
  })
});
// { current_streak: 2, longest_streak: 2, last_active: '2025-06-02' }
```
 
- An empty `events` array returns `current_streak: 0`
- A single event returns `longest_streak: 1`
- Handles 100+ concurrent requests without crashes or dropped data
| Field | Type | Description |
|---|---|---|
| `current_streak` | `number` | Consecutive days ending today or yesterday |
| `longest_streak` | `number` | Longest consecutive run ever recorded |
| `last_active` | `string` | Most recent event date (`YYYY-MM-DD`) |
 
Returns `400` if `events` is not an array or contains an invalid timestamp.

### User Stories / Func. Requirements / Quality Attributes / Non-Func. Requirements:

**`User Story #1:`** Retrieve Current Streak

> As a developer integrating a tracking application, I want to send a list of timestamped completion events and receive a current streak count, so that I can display a user's active streak without implementing the logic myself.

**Functional Requirement:**
Given a valid list of timestamped events, when a POST request is made to `/streak`, then the response returns a 200 status with a `current_streak` integer and a `last_active` date.
Given an empty event list, when a POST request is made to `/streak`, then the response returns a 200 status with a `current_streak` of 0.

<br>

**`User Story #2:`** Retrieve Longest Streak

> As a developer building a progress dashboard, I want to request the longest streak ever recorded from a completion history, so that I can surface a user's personal best without storing derived statistics myself.

**Functional Requirement:**
Given a valid list of timestamped events, when a POST request is made to `/streak`, then the response includes a `longest_streak` integer alongside the current streak.
Given a list with only one event, when a POST request is made to `/streak`, then `longest_streak` returns 1.

**Quality Attribute & Non-functional Requirement:**
_Reliability:_ The service must return a valid response for any well-formed request, even if the event list is very large. This must occur with no crashes or dropped data under a load of at least 100 concurrent requests.
