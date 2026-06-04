// Hunter B. Franklin
// CS361-400, Spring 2026

// Streak Calculator Microservice, Big Pool (A9)

const { app } = require('./streakService');

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`[streak-calculator] running on port ${PORT}`);
  console.log(`[streak-calculator] POST /streak — accepts completion events, returns streak metrics`);
});