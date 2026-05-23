import { Router } from 'express';
import fs from 'fs';
import { requireAuth } from '../auth';

const router = Router();

router.get('/api/files', requireAuth, (req, res) => {
  const file = String(req.query.file || '');
  if (!file) {
    return res.status(400).json({ error: 'missing_file' });
  }
  fs.readFile(`./uploads/${file}`, (err, data) => {
    if (err) {
      return res.status(404).json({ error: 'not_found' });
    }
    res.type('application/octet-stream').send(data);
  });
});

export default router;
