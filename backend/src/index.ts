import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import invoicesRouter from './routes/invoices';
import webhooksRouter from './routes/webhooks';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/invoices', invoicesRouter);
app.use('/api/webhooks', webhooksRouter);

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
