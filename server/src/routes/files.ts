import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { requireAuth } from '../auth';

const router = Router();
const uploadsDir = path.resolve(process.cwd(), 'uploads');

router.get('/api/files', requireAuth, (req, res) => {
  const file = String(req.query.file || '');
  if (!file || file.includes('/') || file.includes('\\') || file.includes('..')) {
    return res.status(400).json({ error: 'invalid_file' });
  }

  const filePath = path.resolve(uploadsDir, path.basename(file));
  const relative = path.relative(uploadsDir, filePath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return res.status(400).json({ error: 'invalid_file' });
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      return res.status(404).json({ error: 'not_found' });
    }
    res.type('application/octet-stream').send(data);
  });
});

export default router;
