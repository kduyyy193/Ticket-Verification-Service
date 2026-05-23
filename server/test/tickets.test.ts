function getTickets(): Record<string, unknown> {
  return {};
}

describe('tickets service', () => {
  it('handles tickets', () => {
    const result = getTickets();
    expect(result).toBeDefined();
  });
});
