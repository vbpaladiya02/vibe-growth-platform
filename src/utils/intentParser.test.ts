import { parseIntent, validateIntent } from './intentParser';

describe('Intent Parser', () => {
  describe('parseIntent', () => {
    it('should parse status filter', () => {
      const intent = parseIntent('show paused campaigns');

      expect(intent.filters.status).toBe('paused');
    });

    it('should parse channel filter', () => {
      const intent = parseIntent('campaigns on meta');

      expect(intent.filters.channel).toBe('meta');
    });

    it('should parse top campaigns by CTR', () => {
      const intent = parseIntent('show top campaigns by ctr');

      expect(intent.sort).toEqual({ field: 'ctr', order: 'desc' });
      expect(intent.limit).toBe(5);
    });

    it('should parse top N campaigns', () => {
      const intent = parseIntent('show top 3 campaigns by cvr');

      expect(intent.sort).toEqual({ field: 'cvr', order: 'desc' });
      expect(intent.limit).toBe(3);
    });

    it('should parse best performing campaign', () => {
      const intent = parseIntent('best performing campaign');

      expect(intent.sort).toEqual({ field: 'conversions', order: 'desc' });
      expect(intent.limit).toBe(1);
    });

    it('should parse worst campaigns', () => {
      const intent = parseIntent('worst campaigns by ctr');

      expect(intent.sort).toEqual({ field: 'ctr', order: 'desc' });
    });

    it('should parse last N days', () => {
      const intent = parseIntent('campaigns last 7 days');

      expect(intent.dateRange).toBeDefined();
      expect(intent.filters.dateFrom).toBeDefined();
      expect(intent.filters.dateTo).toBeDefined();
    });

    it('should parse yesterday', () => {
      const intent = parseIntent('campaigns yesterday');

      expect(intent.dateRange).toBeDefined();
      expect(intent.filters.dateFrom).toBe(intent.filters.dateTo);
    });

    it('should parse this week', () => {
      const intent = parseIntent('campaigns this week');

      expect(intent.dateRange).toBeDefined();
      expect(intent.filters.dateFrom).toBeDefined();
      expect(intent.filters.dateTo).toBeDefined();
    });

    it('should parse this month', () => {
      const intent = parseIntent('campaigns this month');

      expect(intent.dateRange).toBeDefined();
      expect(intent.filters.dateFrom).toBeDefined();
      expect(intent.filters.dateTo).toBeDefined();
    });

    it('should parse complex query', () => {
      const intent = parseIntent('show top 5 active meta campaigns by ctr last 30 days');

      expect(intent.filters.status).toBe('active');
      expect(intent.filters.channel).toBe('meta');
      expect(intent.sort).toEqual({ field: 'ctr', order: 'desc' });
      expect(intent.limit).toBe(5);
      expect(intent.dateRange).toBeDefined();
    });

    it('should handle empty prompt', () => {
      const intent = parseIntent('');

      expect(intent.filters).toEqual({});
      expect(intent.sort).toBeUndefined();
    });
  });

  describe('validateIntent', () => {
    it('should validate valid intent', () => {
      const validation = validateIntent('show top campaigns by ctr');

      expect(validation.valid).toBe(true);
      expect(validation.hints).toBeUndefined();
    });

    it('should reject empty prompt', () => {
      const validation = validateIntent('');

      expect(validation.valid).toBe(false);
      expect(validation.hints).toBeDefined();
      expect(validation.hints).toContain('Prompt cannot be empty');
    });

    it('should reject unparseable prompt', () => {
      const validation = validateIntent('random gibberish text');
      console.error(validation.hints)

      expect(validation.valid).toBe(false);
      expect(validation.hints).toBeDefined();
    });

    it('should accept prompt with filters', () => {
      const validation = validateIntent('paused campaigns');

      expect(validation.valid).toBe(true);
    });

    it('should accept prompt with sorting', () => {
      const validation = validateIntent('by conversions');

      expect(validation.valid).toBe(true);
    });
  });
});
