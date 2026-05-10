const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { generateSF2 } = require('./index');

const app = express();
app.use(cors());

app.get('/generate-sf2', async (req, res) => {
  const { month, year } = req.query;

  if (!month || !year) {
    return res.status(400).json({ error: 'month and year query params are required' });
  }

  const monthNum = parseInt(month);
  const yearNum  = parseInt(year);

  if (isNaN(monthNum) || monthNum < 1 || monthNum > 12 || isNaN(yearNum)) {
    return res.status(400).json({ error: 'Invalid month or year' });
  }

  try {
    const buffer = await generateSF2(monthNum, yearNum);
    const monthName = new Date(yearNum, monthNum - 1, 1)
      .toLocaleString('default', { month: 'long' });
    const filename = `SF2_${monthName}_${yearNum}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    console.error('SF2 generation error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate SF2 report' });
  }
});


app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/', (_req, res) => res.json({ status: 'ok', message: 'E-QRAS SF2 server is running', endpoints: ['GET /generate-sf2?month=4&year=2026', 'GET /health'] }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`SF2 server running on http://localhost:${PORT}`));
