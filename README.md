# Streak Calculator Microservice

## ```Owner:``` Hunter Franklin

### Description:
A microservice that accepts a history of timestamped completion events and returns streak metrics such as current streak, longest streak, and last active date. It can be integrated into any application that tracks repeated user actions or behavior over time.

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
