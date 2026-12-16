/**
 * Phase 0 Security TDD Specification for FreeLLM Firestore Rules.
 * Verifies the 12 Dirty Dozen adversarial payloads against the Eight Pillars.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: { uid: string | null; email?: string; email_verified?: boolean };
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified admin email spoof',
    actor: { uid: 'spoof-1', email: 'cindywang8812@gmail.com', email_verified: false },
    operation: 'create',
    path: '/links/test-1',
    payload: { title: 'Spoof', url: 'https://mp.weixin.qq.com/s/abc', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-admin link creation',
    actor: { uid: 'user-2', email: 'visitor@example.com', email_verified: true },
    operation: 'create',
    path: '/links/spam-1',
    payload: { title: 'Spam', url: 'https://mp.weixin.qq.com/s/spam', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow field injection on create',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/shadow-1',
    payload: { title: 'Valid Title', isVerified: true, url: 'https://mp.weixin.qq.com/s/x' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Javascript scheme URL injection',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/xss-1',
    payload: { title: 'Bad Link', url: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Oversized title string (>160 chars)',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/big-1',
    payload: { title: 'A'.repeat(200), url: 'https://mp.weixin.qq.com/s/big' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Document ID poisoning',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/' + 'x'.repeat(160),
    payload: { title: 'Long ID', url: 'https://mp.weixin.qq.com/s/long' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unbounded tags list (>8)',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/tags-1',
    payload: { title: 'Many Tags', tags: ['1', '2', '3', '4', '5', '6', '7', '8', '9'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Author UID spoofing',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/author-1',
    payload: { title: 'Spoofed Author', authorId: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Forged client timestamp',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'create',
    path: '/links/time-1',
    payload: { title: 'Past Time', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable authorId modification on update',
    actor: { uid: 'admin-1', email: 'cindywang8812@gmail.com', email_verified: true },
    operation: 'update',
    path: '/links/existing-1',
    payload: { authorId: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Cross-user PII subscriber read',
    actor: { uid: 'user-2', email: 'visitor@example.com', email_verified: true },
    operation: 'get',
    path: '/subscribers/user-1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-assigned admin privilege escalation',
    actor: { uid: 'user-2', email: 'visitor@example.com', email_verified: true },
    operation: 'create',
    path: '/admins/user-2',
    payload: { email: 'visitor@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
