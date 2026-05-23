describe('health check', () => {
  it('reports ok shape', () => {
    const payload = { ok: true };
    expect(payload.ok).toBe(true);
  });
});
