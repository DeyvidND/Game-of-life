import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { router } from '../routes';
import { clearAllSessions } from '../sessionStore';
import { createEmptyGrid } from '../game';

function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(router);
  return app;
}

describe('API routes', () => {
  let app: express.Express;

  beforeEach(() => {
    clearAllSessions();
    app = createApp();
  });

  describe('POST /api/game', () => {
    it('creates a session with a valid grid and returns 201', async () => {
      const grid = createEmptyGrid();
      grid[1][1] = 1;

      const res = await request(app)
        .post('/api/game')
        .send({ grid })
        .expect(201);

      expect(res.body.sessionId).toBeDefined();
      expect(typeof res.body.sessionId).toBe('string');
      expect(res.body.generation).toBe(0);
      expect(res.body.grid[1][1]).toBe(1);
    });

    it('returns 400 for invalid grid (wrong size)', async () => {
      const grid = Array.from({ length: 10 }, () => Array(10).fill(0));

      const res = await request(app)
        .post('/api/game')
        .send({ grid })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('returns 400 for invalid grid (bad values)', async () => {
      const grid = createEmptyGrid();
      grid[0][0] = 5;

      const res = await request(app)
        .post('/api/game')
        .send({ grid })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('returns 400 for missing grid', async () => {
      const res = await request(app)
        .post('/api/game')
        .send({})
        .expect(400);

      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/game/:sessionId', () => {
    it('returns 200 with session state for valid session', async () => {
      const grid = createEmptyGrid();
      grid[3][3] = 1;

      const createRes = await request(app)
        .post('/api/game')
        .send({ grid });

      const sessionId = createRes.body.sessionId;

      const res = await request(app)
        .get(`/api/game/${sessionId}`)
        .expect(200);

      expect(res.body.sessionId).toBe(sessionId);
      expect(res.body.generation).toBe(0);
      expect(res.body.grid[3][3]).toBe(1);
    });

    it('returns 404 for unknown session', async () => {
      const res = await request(app)
        .get('/api/game/nonexistent-id')
        .expect(404);

      expect(res.body.error).toBeDefined();
    });
  });

  describe('POST /api/game/:sessionId/next', () => {
    it('advances generation and returns updated state', async () => {
      const grid = createEmptyGrid();
      // Blinker horizontal
      grid[1][0] = 1;
      grid[1][1] = 1;
      grid[1][2] = 1;

      const createRes = await request(app)
        .post('/api/game')
        .send({ grid });

      const sessionId = createRes.body.sessionId;

      const res = await request(app)
        .post(`/api/game/${sessionId}/next`)
        .expect(200);

      expect(res.body.generation).toBe(1);
      // Blinker should now be vertical
      expect(res.body.grid[0][1]).toBe(1);
      expect(res.body.grid[1][1]).toBe(1);
      expect(res.body.grid[2][1]).toBe(1);
      expect(res.body.grid[1][0]).toBe(0);
      expect(res.body.grid[1][2]).toBe(0);
    });

    it('returns 404 for unknown session', async () => {
      const res = await request(app)
        .post('/api/game/nonexistent-id/next')
        .expect(404);

      expect(res.body.error).toBeDefined();
    });

    it('advances multiple generations correctly', async () => {
      const grid = createEmptyGrid();
      // Blinker horizontal
      grid[1][0] = 1;
      grid[1][1] = 1;
      grid[1][2] = 1;

      const createRes = await request(app)
        .post('/api/game')
        .send({ grid });

      const sessionId = createRes.body.sessionId;

      // Gen 1: horizontal → vertical
      const gen1 = await request(app)
        .post(`/api/game/${sessionId}/next`)
        .expect(200);
      expect(gen1.body.generation).toBe(1);

      // Gen 2: vertical → horizontal
      const gen2 = await request(app)
        .post(`/api/game/${sessionId}/next`)
        .expect(200);
      expect(gen2.body.generation).toBe(2);
      expect(gen2.body.grid[1][0]).toBe(1);
      expect(gen2.body.grid[1][1]).toBe(1);
      expect(gen2.body.grid[1][2]).toBe(1);
    });

    it('all-dead grid stays all-dead after advance', async () => {
      const grid = createEmptyGrid();

      const createRes = await request(app)
        .post('/api/game')
        .send({ grid });

      const sessionId = createRes.body.sessionId;

      const res = await request(app)
        .post(`/api/game/${sessionId}/next`)
        .expect(200);

      expect(res.body.generation).toBe(1);
      for (let r = 0; r < 20; r++) {
        for (let c = 0; c < 20; c++) {
          expect(res.body.grid[r][c]).toBe(0);
        }
      }
    });
  });

  describe('DELETE /api/game/:sessionId', () => {
    it('deletes session and returns success', async () => {
      const grid = createEmptyGrid();

      const createRes = await request(app)
        .post('/api/game')
        .send({ grid });

      const sessionId = createRes.body.sessionId;

      await request(app)
        .delete(`/api/game/${sessionId}`)
        .expect(200);

      // Session should now be gone
      await request(app)
        .get(`/api/game/${sessionId}`)
        .expect(404);
    });

    it('returns 404 for unknown session', async () => {
      const res = await request(app)
        .delete('/api/game/nonexistent-id')
        .expect(404);

      expect(res.body.error).toBeDefined();
    });
  });

  describe('session isolation', () => {
    it('advancing one session does not affect another', async () => {
      const grid1 = createEmptyGrid();
      grid1[1][0] = 1;
      grid1[1][1] = 1;
      grid1[1][2] = 1;

      const grid2 = createEmptyGrid();
      grid2[5][5] = 1;
      grid2[5][6] = 1;
      grid2[6][5] = 1;
      grid2[6][6] = 1;

      const res1 = await request(app).post('/api/game').send({ grid: grid1 });
      const res2 = await request(app).post('/api/game').send({ grid: grid2 });

      const id1 = res1.body.sessionId;
      const id2 = res2.body.sessionId;

      // Advance session 1
      await request(app).post(`/api/game/${id1}/next`);

      // Session 2 should be unchanged
      const check2 = await request(app).get(`/api/game/${id2}`).expect(200);
      expect(check2.body.generation).toBe(0);
      expect(check2.body.grid[5][5]).toBe(1);
      expect(check2.body.grid[5][6]).toBe(1);
      expect(check2.body.grid[6][5]).toBe(1);
      expect(check2.body.grid[6][6]).toBe(1);

      // Session 1 should be advanced
      const check1 = await request(app).get(`/api/game/${id1}`).expect(200);
      expect(check1.body.generation).toBe(1);
    });
  });
});
