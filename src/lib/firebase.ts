import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { PageId } from '../data/portalData';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'cindywang8812@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export type MediaType = 'article' | 'image' | 'video' | 'tool';

export interface WeChatLinkEntry {
  id: string;
  title: string;
  summary: string;
  url: string;
  coverImage: string;
  mediaType: MediaType;
  channel: PageId;
  subMenu: string;
  sourceAccount: string;
  tags: string[];
  status: 'published' | 'draft';
  featured: boolean;
  authorId: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface WeChatLinkInput {
  title: string;
  summary: string;
  url: string;
  coverImage: string;
  mediaType: MediaType;
  channel: PageId;
  subMenu: string;
  sourceAccount: string;
  tags: string[];
  status: 'published' | 'draft';
  featured: boolean;
}

const WECHAT_IMAGE_HOSTS = new Set([
  'mmbiz.qpic.cn',
  'mmbiz.qlogo.cn',
  'res.wx.qq.com',
  'wx.qlogo.cn',
]);

export function resolveProxiedImageUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    // Upgrade WeChat CDN http links to https; <meta name="referrer" content="no-referrer">
    // and img referrerPolicy="no-referrer" bypass anti-hotlink purely in the static frontend.
    if (parsed.protocol === 'http:' && WECHAT_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
      parsed.protocol = 'https:';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export async function fetchStaticWeChatLinks(): Promise<WeChatLinkEntry[]> {
  try {
    const resp = await fetch('/data/wechat-links.json', { cache: 'no-cache' });
    if (!resp.ok) return [];
    const json = await resp.json();
    const rawItems = Array.isArray(json) ? json : Array.isArray(json?.items) ? json.items : [];
    return rawItems
      .filter((item: unknown): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .filter((item: Record<string, unknown>) => typeof item.url === 'string' && isSafeExternalUrl(item.url))
      .map((item: Record<string, unknown>, idx: number): WeChatLinkEntry => ({
        id: typeof item.id === 'string' && item.id ? item.id : `static-wx-${idx}`,
        title: typeof item.title === 'string' ? item.title : '微信公众号内容',
        summary: typeof item.summary === 'string' ? item.summary : '',
        url: String(item.url),
        coverImage: typeof item.coverImage === 'string' ? item.coverImage : '',
        mediaType:
          item.mediaType === 'image' || item.mediaType === 'video' || item.mediaType === 'tool'
            ? item.mediaType
            : 'article',
        channel:
          item.channel === 'models' ||
          item.channel === 'agents' ||
          item.channel === 'vps' ||
          item.channel === 'skills' ||
          item.channel === 'ontology'
            ? item.channel
            : 'home',
        subMenu: typeof item.subMenu === 'string' ? item.subMenu : 'wechat-pool',
        sourceAccount: typeof item.sourceAccount === 'string' ? item.sourceAccount : '微信公众号',
        tags: Array.isArray(item.tags) ? item.tags.map(String).slice(0, 8) : [],
        status: item.status === 'draft' ? 'draft' : 'published',
        featured: Boolean(item.featured),
        authorId: typeof item.authorId === 'string' ? item.authorId : 'static-json',
        createdAtIso:
          typeof item.createdAtIso === 'string' ? item.createdAtIso : new Date().toISOString(),
        updatedAtIso:
          typeof item.updatedAtIso === 'string' ? item.updatedAtIso : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isUserAdmin(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

function sanitizeLinkPayload(input: WeChatLinkInput) {
  const title = input.title.trim().slice(0, 160);
  const summary = input.summary.trim().slice(0, 600);
  const url = input.url.trim().slice(0, 1000);
  const coverImage = input.coverImage.trim().slice(0, 1000);
  const subMenu = (input.subMenu.trim() || 'wechat-pool')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 60);
  const sourceAccount = (input.sourceAccount.trim() || '微信公众号').slice(0, 80);
  const tags = input.tags
    .map((t) => t.trim().slice(0, 32))
    .filter(Boolean)
    .slice(0, 8);

  if (title.length < 2) {
    throw new Error('标题至少需要 2 个字符');
  }
  if (!/^https?:\/\/.+/.test(url)) {
    throw new Error('链接必须以 http:// 或 https:// 开头');
  }
  if (coverImage && !/^https?:\/\/.+/.test(coverImage)) {
    throw new Error('封面图链接必须以 http:// 或 https:// 开头');
  }

  return {
    title,
    summary,
    url,
    coverImage,
    mediaType: input.mediaType,
    channel: input.channel,
    subMenu,
    sourceAccount,
    tags,
    status: input.status,
    featured: Boolean(input.featured),
  };
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function mapDocToLink(id: string, data: Record<string, unknown>): WeChatLinkEntry {
  return {
    id,
    title: String(data.title || ''),
    summary: String(data.summary || ''),
    url: String(data.url || ''),
    coverImage: String(data.coverImage || ''),
    mediaType: (['article', 'image', 'video', 'tool'].includes(String(data.mediaType))
      ? data.mediaType
      : 'article') as MediaType,
    channel: (['home', 'models', 'agents', 'vps', 'skills', 'ontology'].includes(
      String(data.channel)
    )
      ? data.channel
      : 'home') as PageId,
    subMenu: String(data.subMenu || 'wechat-pool'),
    sourceAccount: String(data.sourceAccount || '微信公众号'),
    tags: Array.isArray(data.tags) ? data.tags.map((x) => String(x)).slice(0, 8) : [],
    status: data.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(data.featured),
    authorId: String(data.authorId || ''),
    createdAtIso: timestampToIso(data.createdAt),
    updatedAtIso: timestampToIso(data.updatedAt),
  };
}

export async function fetchPublishedLinks(maxCount = 80): Promise<WeChatLinkEntry[]> {
  const path = 'links';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapDocToLink(d.id, d.data() as Record<string, unknown>));
    return items.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllLinksForAdmin(maxCount = 120): Promise<WeChatLinkEntry[]> {
  const path = 'links';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToLink(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWeChatLink(input: WeChatLinkInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('请先使用管理员 Google 账号登录');
  const clean = sanitizeLinkPayload(input);
  const path = 'links';
  try {
    const ref = await addDoc(collection(db, path), {
      ...clean,
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWeChatLink(id: string, input: WeChatLinkInput): Promise<void> {
  const clean = sanitizeLinkPayload(input);
  const path = `links/${id}`;
  try {
    await updateDoc(doc(db, 'links', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWeChatLink(id: string): Promise<void> {
  const path = `links/${id}`;
  try {
    await deleteDoc(doc(db, 'links', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSubscriberPreference(email: string, topics: string[]): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return;
  const path = `subscribers/${uid}`;
  try {
    await setDoc(doc(db, 'subscribers', uid), {
      userId: uid,
      email: email.trim().slice(0, 160),
      topics: topics.slice(0, 6).map((t) => t.slice(0, 32)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
