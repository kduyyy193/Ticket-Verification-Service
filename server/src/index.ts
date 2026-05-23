import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from './routes/auth';
import ticketRoutes from './routes/tickets';
import verifyRoutes from './routes/verify';
import filesRoutes from './routes/files';
import eventsRoutes from './routes/events';

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use(authRoutes);
app.use(ticketRoutes);
app.use(verifyRoutes);
app.use(filesRoutes);
app.use(eventsRoutes);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).send(err.stack);
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`server listening on :${port}`);
});
