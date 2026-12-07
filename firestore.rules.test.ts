// Security rule verification matrix against Dirty Dozen payloads
export const DIRTY_DOZEN_SPEC = [
  { id: 1, name: 'Cross-user profile read', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email write', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow field injection (isAdmin)', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Identity spoofing (ownerId mismatch)', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Client-forged timestamp', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Oversized ID poisoning (>128 chars)', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Oversized chat payload (>4000 chars)', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Unbounded array injection (>8 meals)', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Invalid enum goal', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Immutable ownerId mutation', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Blanket users collection list', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Orphaned subcollection write', expected: 'PERMISSION_DENIED' },
] as const;
