import { Router } from 'express';
import { requireAuth } from '../auth';
import {
  listTickets,
  issueTicket,
  revokeTicket,
  getTicketById,
  findTicketByExternalOrderId,
} from '../services/tickets';

const router = Router();

router.get('/api/tickets', requireAuth, async (req, res) => {
  const page = Number(req.query.page) || 1;
  const tickets = await listTickets(page);
  res.json({ tickets });
});

router.post('/api/tickets', requireAuth, async (req, res) => {
  const { eventId, buyerEmail, amount, externalOrderId } = req.body;
  if (!eventId || !buyerEmail || typeof amount !== 'number') {
    return res.status(400).json({ error: 'missing_fields' });
  }
  const ticket = await issueTicket({ eventId, buyerEmail, amount, externalOrderId });
  res.status(201).json({ ticket });
});

router.post('/api/tickets/:id/revoke', requireAuth, async (req, res) => {
  const existing = await getTicketById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'not_found' });
  }
  const ticket = await revokeTicket(req.params.id);
  res.json({ ticket });
});

router.post('/api/webhooks/payment', async (req, res) => {
  const { externalOrderId, eventId, buyerEmail, amount } = req.body;
  if (!externalOrderId || !eventId || !buyerEmail || typeof amount !== 'number') {
    return res.status(400).json({ error: 'missing_fields' });
  }
  const existing = await findTicketByExternalOrderId(externalOrderId);
  if (existing) {
    return res.status(200).json({ ticket: existing });
  }
  const ticket = await issueTicket({ eventId, buyerEmail, amount, externalOrderId });
  res.status(201).json({ ticket });
});

export default router;
