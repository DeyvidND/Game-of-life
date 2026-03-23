import { Router, Request, Response } from 'express';
import { validateGrid } from './game';
import {
  createSession,
  getSession,
  deleteSession,
  advanceSession,
} from './sessionStore';

export const router = Router();

interface SessionParams {
  sessionId: string;
}

router.post('/api/game', (req: Request, res: Response) => {
  const { grid } = req.body;

  if (!validateGrid(grid)) {
    res.status(400).json({
      error: 'Invalid grid. Must be a 20x20 array of 0s and 1s.',
    });
    return;
  }

  const session = createSession(grid);
  res.status(201).json({
    sessionId: session.id,
    grid: session.grid,
    generation: session.generation,
  });
});

router.get('/api/game/:sessionId', (req: Request<SessionParams>, res: Response) => {
  const session = getSession(req.params.sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }

  res.status(200).json({
    sessionId: session.id,
    grid: session.grid,
    generation: session.generation,
  });
});

router.post('/api/game/:sessionId/next', (req: Request<SessionParams>, res: Response) => {
  const session = advanceSession(req.params.sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }

  res.status(200).json({
    sessionId: session.id,
    grid: session.grid,
    generation: session.generation,
  });
});

router.delete('/api/game/:sessionId', (req: Request<SessionParams>, res: Response) => {
  const session = getSession(req.params.sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }

  deleteSession(req.params.sessionId);
  res.status(200).json({ success: true });
});
