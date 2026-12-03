import { estimateTraffic } from './learn.models';

describe('estimateTraffic', () => {
  it('spreads daily requests into average and peak RPS', () => {
    const result = estimateTraffic({
      dailyUsers: 10_000,
      requestsPerUser: 20,
      peakFactor: 5,
      avgLatencyMs: 100,
      cacheHitRatio: 0.8
    });

    expect(result.dailyRequests).toBe(200_000);
    expect(result.averageRps).toBeCloseTo(2.3148, 3);
    expect(result.peakRps).toBeCloseTo(11.574, 3);
    expect(result.concurrentRequests).toBeCloseTo(1.1574, 3);
    expect(result.databaseRps).toBeCloseTo(2.3148, 3);
    expect(result.cacheSavedRps).toBeCloseTo(9.2592, 3);
  });

  it('returns zeros when there is no traffic', () => {
    const result = estimateTraffic({
      dailyUsers: 0,
      requestsPerUser: 20,
      peakFactor: 5,
      avgLatencyMs: 100,
      cacheHitRatio: 0.8
    });

    expect(result.dailyRequests).toBe(0);
    expect(result.averageRps).toBe(0);
    expect(result.peakRps).toBe(0);
    expect(result.databaseRps).toBe(0);
  });

  it('never sends more than the peak to the database', () => {
    const result = estimateTraffic({
      dailyUsers: 10_000,
      requestsPerUser: 20,
      peakFactor: 3,
      avgLatencyMs: 50,
      cacheHitRatio: 1
    });

    expect(result.databaseRps).toBe(0);
    expect(result.cacheSavedRps).toBeCloseTo(result.peakRps, 6);
  });

  it('clamps the cache hit ratio outside 0..1', () => {
    const result = estimateTraffic({
      dailyUsers: 1_000,
      requestsPerUser: 10,
      peakFactor: 1,
      avgLatencyMs: 10,
      cacheHitRatio: 4
    });

    expect(result.databaseRps).toBe(0);
  });
});
