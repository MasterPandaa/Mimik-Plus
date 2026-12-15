import { describe, expect, it } from 'vitest';
import { getCustomPromptSuffix } from '@/core/capture/ai/prompts';

describe('getCustomPromptSuffix', () => {
  it('returns empty string for undefined, empty, or whitespace-only input', () => {
    expect(getCustomPromptSuffix(undefined)).toBe('');
    expect(getCustomPromptSuffix('')).toBe('');
    expect(getCustomPromptSuffix('   \n\t  ')).toBe('');
  });

  it('appends trimmed custom instructions block when provided', () => {
    const suffix = getCustomPromptSuffix('  Use formal tone and refer to Acme Portal.  ');
    expect(suffix).toContain('ADDITIONAL USER INSTRUCTIONS:');
    expect(suffix).toContain('Use formal tone and refer to Acme Portal.');
  });
});
