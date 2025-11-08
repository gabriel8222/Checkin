const express = require('express');
const app = express();
const PORT = process.env.PORT || 3007;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'session-service', port: PORT });
});

app.listen(PORT, () => {
  console.log('Session Service running on port ' + PORT);
});
