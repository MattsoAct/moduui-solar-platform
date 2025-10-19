describe('Simple Test', () => {
  it('should pass a basic test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should test async operations', async () => {
    const result = await Promise.resolve('test');
    expect(result).toBe('test');
  });
});