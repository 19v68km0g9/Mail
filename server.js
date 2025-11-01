const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Setup PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Ensure table exists
(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      value TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    )
  `);
})().catch(err => console.error('Table create error', err));

// Endpoint to save password
app.post('/save', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ ok: false });

    await pool.query('INSERT INTO submissions(value) VALUES($1)', [password]);
    console.log('Saved to DB:', password);
    res.json({ ok: true });
  } catch (err) {
    console.error('Save error', err);
    res.status(500).json({ ok: false });
  }
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
