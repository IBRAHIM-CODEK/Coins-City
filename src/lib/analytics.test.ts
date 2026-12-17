import { describe, expect, it } from 'vitest';
import { scrubUrl } from './analytics';

describe('analytics URL scrubbing', () => {
  it('drops query strings and fragments', () => {
    expect(scrubUrl({ type: 'pageview', url: 'https://coins.example/?name=Jake&tag=ABC#coins' }).url).toBe('https://coins.example/');
    expect(scrubUrl({ type: 'pageview', url: 'https://coins.example/help' }).url).toBe('https://coins.example/help');
  });
});
