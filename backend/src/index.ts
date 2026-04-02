import express from 'express';
import cors from 'cors';
import { expandLookahead } from './services/reminderService';
import apiRouter from './routes/index';

const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', apiRouter);

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Pflanzendatenbank Backend läuft auf http://localhost:${PORT}`);
  // Expand lookahead on startup
  try {
    expandLookahead();
    console.log('Kalender-Events aktualisiert.');
  } catch (err) {
    console.error('Fehler beim Aktualisieren der Kalender-Events:', err);
  }
});
