const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const messageRoutes = require('./routes/messageRoutes');

const app = express();
const port = 3000

app.use(express.json()); // Untuk menangani JSON di request body

// Middleware untuk verifikasi x-api-key
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];  // Ambil API key dari header

  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(403).send({ error: 'Invalid API Key' });
  }
  next();
});

app.use('/api', messageRoutes);

app.listen(port, () => {
  console.log(`Server is running on port http://localhost:${port}`)
})
