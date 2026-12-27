import { describe, expect, it } from 'vitest';
import manifest from '../../manifest.js';

describe('extension manifest', () => {
  it('defines a Manifest V3 user-controlled study extension', () => {
    expect(manifest.name).toMatch(/MARK-1/);
    expect(manifest.permissions).toEqual(expect.arrayContaining(['sidePanel', 'storage', 'identity', 'scripting', 'alarms', 'activeTab']));
  });

  it('can only reach local practice pages, never a real website', () => {
    expect(manifest.host_permissions).toEqual(['http://localhost/*', 'http://127.0.0.1/*']);
    expect('optional_host_permissions' in manifest).toBe(false);
    expect(manifest.permissions).toContain('activeTab');
  });
});
