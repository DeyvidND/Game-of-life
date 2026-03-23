const API_BASE = '/api';

export async function createGame(
  grid: number[][]
): Promise<{ sessionId: string; grid: number[][]; generation: number }> {
  const response = await fetch(`${API_BASE}/game`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grid }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Failed to create game: ${response.status}`);
  }
  return response.json();
}

export async function nextGeneration(
  sessionId: string
): Promise<{ grid: number[][]; generation: number }> {
  const response = await fetch(
    `${API_BASE}/game/${encodeURIComponent(sessionId)}/next`,
    { method: 'POST' }
  );
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Failed to advance generation: ${response.status}`);
  }
  return response.json();
}

export async function stopGame(sessionId: string): Promise<void> {
  await fetch(`${API_BASE}/game/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
}
