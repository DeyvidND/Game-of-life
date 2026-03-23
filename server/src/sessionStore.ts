import crypto from 'crypto';
import { nextGeneration } from './game';

export interface Session {
  id: string;
  grid: number[][];
  generation: number;
  started: boolean;
}

const sessions = new Map<string, Session>();

export function createSession(grid: number[][]): Session {
  const id = crypto.randomUUID();
  const session: Session = {
    id,
    grid: grid.map(row => [...row]),
    generation: 0,
    started: true,
  };
  sessions.set(id, session);
  return session;
}

export function getSession(id: string): Session | undefined {
  return sessions.get(id);
}

export function deleteSession(id: string): boolean {
  return sessions.delete(id);
}

export function advanceSession(id: string): Session | null {
  const session = sessions.get(id);
  if (!session) return null;
  session.grid = nextGeneration(session.grid);
  session.generation++;
  return session;
}

export function clearAllSessions(): void {
  sessions.clear();
}
