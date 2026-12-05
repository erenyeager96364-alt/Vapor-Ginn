import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  linkWithPopup,
  reauthenticateWithPopup,
  signInWithPopup,
  User,
  UserCredential,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { DEFAULT_PRESENTATIONS } from './data/presentations';
import {
  OrderReceipt,
  PresentationDeck,
  PresentationSlide,
  PresentationThemeId,
  SupportMessage,
  SupportSenderRole,
  SupportThread,
  SupportThreadStatus,
} from './types/store';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
];

export const SUPPORT_ALERT_EMAIL = 'kira505yamato@gmail.com';
export const ADMIN_PRIMARY_EMAIL = 'gurengezankyosanka@gmail.com';
const SUPPORT_LOCAL_KEY = 'vg_support_threads_v1';

export const SUPPORT_COPY = {
  WELCOME_GREETING:
    'Hello and welcome to Vapor Ginn Customer Support. How can we assist you today?',
  SYNC_AUTO_REPLY:
    'Thank you for reaching out. Please hold on for a moment while we connect you with one of our team members—we have notified our support desk and will reply shortly.',
  EMAIL_SUBJECT: '[Vapor Ginn Support] A customer needs assistance',
};

const app = initializeApp(firebaseConfig);
const firestoreDatabaseId =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-vaporginn-b140e53c-7c9d-4d64-8467-1d350cc529d8';
export const db = getFirestore(app, firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const gmailGoogleProvider = new GoogleAuthProvider();
gmailGoogleProvider.setCustomParameters({ prompt: 'consent select_account' });
for (const scope of WORKSPACE_SCOPES) {
  gmailGoogleProvider.addScope(scope);
}

// Cache Google Workspace access token strictly in memory (never localStorage/sessionStorage)
let cachedGmailAccessToken: string | null = null;

export function clearGmailAccessToken(): void {
  cachedGmailAccessToken = null;
}

export function hasGmailAccessToken(): boolean {
  return Boolean(cachedGmailAccessToken);
}

export function captureGmailAccessToken(result: UserCredential): string | null {
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (credential?.accessToken) {
    cachedGmailAccessToken = credential.accessToken;
    return credential.accessToken;
  }
  return null;
}

export async function signInWithGoogleAndCaptureToken(): Promise<UserCredential> {
  const result = await signInWithPopup(auth, googleProvider);
  return result;
}

function mapGmailOAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return new Error('Gmail authorization popup was closed before completing.');
    case 'auth/popup-blocked':
      return new Error('Browser blocked the Gmail authorization popup. Allow popups or use the email app link below.');
    case 'auth/cancelled-popup-request':
      return new Error('Another authorization window is open. Close it and try again.');
    case 'auth/unauthorized-domain':
      return new Error('This domain is not authorized for Google popups yet. Use the email app link below.');
    default:
      return err instanceof Error ? err : new Error('Could not authorize Gmail send permission.');
  }
}

export async function authorizeGmailSendToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedGmailAccessToken) {
    return cachedGmailAccessToken;
  }

  const current = auth.currentUser;
  let result: UserCredential;

  try {
    if (current) {
      const hasGoogleLinked = current.providerData.some(
        (p) => p.providerId === 'google.com'
      );
      if (hasGoogleLinked) {
        result = await reauthenticateWithPopup(current, gmailGoogleProvider);
      } else {
        result = await linkWithPopup(current, gmailGoogleProvider);
      }
    } else {
      result = await signInWithPopup(auth, gmailGoogleProvider);
    }
  } catch (err) {
    throw mapGmailOAuthError(err);
  }

  const token = captureGmailAccessToken(result);
  if (!token) {
    throw new Error('Could not obtain Gmail permission token from Google sign-in.');
  }
  return token;
}

function encodeUtf8Base64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function encodeBase64Url(input: string): string {
  return encodeUtf8Base64(input)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function buildSupportEmailBody(
  customerName: string,
  customerEmail: string,
  customerMessage: string
): string {
  return [
    'Hello Vapor Ginn Support Team,',
    '',
    'A customer needs assistance in Customer Support. Please open the Vapor Ginn app, switch to Owner Mode, and open Customer Messages to reply.',
    '',
    `Customer: ${customerName} (${customerEmail})`,
    `Message: ${customerMessage}`,
    `Sent at: ${new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })}`,
  ].join('\n');
}

export function buildSupportMailtoHref(
  customerName: string,
  customerEmail: string,
  customerMessage: string
): string {
  const subject = encodeURIComponent(SUPPORT_COPY.EMAIL_SUBJECT);
  const body = encodeURIComponent(
    buildSupportEmailBody(customerName, customerEmail, customerMessage)
  );
  return `mailto:${SUPPORT_ALERT_EMAIL}?subject=${subject}&body=${body}`;
}

export async function sendSupportAlertViaGmail(params: {
  customerName: string;
  customerEmail: string;
  customerMessage: string;
}): Promise<void> {
  const { customerName, customerEmail, customerMessage } = params;
  const bodyText = buildSupportEmailBody(
    customerName,
    customerEmail,
    customerMessage
  );
  const encodedSubject = `=?UTF-8?B?${encodeUtf8Base64(SUPPORT_COPY.EMAIL_SUBJECT)}?=`;
  const rawMime = [
    `To: ${SUPPORT_ALERT_EMAIL}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    bodyText,
  ].join('\r\n');

  const raw = encodeBase64Url(rawMime);

  const attemptSend = async (token: string) =>
    fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });

  let token = await authorizeGmailSendToken(false);
  let res = await attemptSend(token);

  if (res.status === 401) {
    clearGmailAccessToken();
    token = await authorizeGmailSendToken(true);
    res = await attemptSend(token);
  }

  if (!res.ok) {
    if (res.status === 403) {
      throw new Error(
        'Gmail send permission was not granted or Gmail API is restricted for this account. You can send via your email app below.'
      );
    }
    const errPayload = await res.text().catch(() => '');
    throw new Error(
      errPayload || `Gmail send failed with status ${res.status}.`
    );
  }
}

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
void testConnection();

const profileSyncQueue = new Map<string, Promise<void>>();

async function syncUserProfileInternal(
  user: User,
  fallbackName?: string
): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const rawName = (
    user.displayName ||
    fallbackName ||
    user.email?.split('@')[0] ||
    'Customer'
  ).trim();
  const resolvedName = (rawName || 'Customer').slice(0, 100);
  const rawEmail = (user.email || 'customer@vaporginn.com').trim();
  const resolvedEmail = (rawEmail.length >= 3 ? rawEmail : 'customer@vaporginn.com').slice(0, 200);

  if (!existingSnap.exists()) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: resolvedName,
        email: resolvedEmail,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else if (fallbackName && fallbackName.trim()) {
    const nextName = fallbackName.trim().slice(0, 100);
    if (nextName && existingSnap.data()?.displayName !== nextName) {
      try {
        await updateDoc(userRef, {
          displayName: nextName,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  }
}

export function ensureUserProfile(user: User, fallbackName?: string): Promise<void> {
  const prev = profileSyncQueue.get(user.uid) ?? Promise.resolve();
  const next = prev
    .catch(() => {
      // Continue queue even if a prior sync failed
    })
    .then(() => syncUserProfileInternal(user, fallbackName));

  profileSyncQueue.set(user.uid, next);
  return next.finally(() => {
    if (profileSyncQueue.get(user.uid) === next) {
      profileSyncQueue.delete(user.uid);
    }
  });
}

export async function saveOrderToFirestore(
  receipt: OrderReceipt,
  userId: string
): Promise<void> {
  const safeOrderNum = receipt.orderNumber.replace(/[^a-zA-Z0-9_-]/g, '') || 'VG';
  const orderId = `${safeOrderNum}-${Date.now().toString(36)}`.slice(0, 128);
  const path = `orders/${orderId}`;
  try {
    const rawCount = receipt.items.reduce((sum, item) => sum + item.quantity, 0);
    const safeSubtotal = Math.max(0, Math.round(receipt.subtotal * 100) / 100);
    const safeShipping = Math.max(0, Math.round(receipt.shipping * 100) / 100);
    const safeTotal = Math.max(0, Math.round(receipt.total * 100) / 100);
    await setDoc(doc(db, 'orders', orderId), {
      orderNumber: receipt.orderNumber.slice(0, 32),
      userId,
      customerName: (receipt.customerName.trim() || 'Customer').slice(0, 120),
      email: (receipt.email.trim() || 'customer@vaporginn.com').slice(0, 200),
      shippingAddress: (receipt.shippingAddress.trim() || 'Pending address').slice(0, 300),
      paymentMethod: receipt.paymentMethod,
      status: 'confirmed',
      subtotal: safeSubtotal,
      shipping: safeShipping,
      total: safeTotal,
      itemCount: Math.max(1, Math.min(100, Math.trunc(rawCount) || 1)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Support Threads Local + Firestore Hybrid Persistence ---

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val) {
    return val;
  }
  return new Date().toISOString();
}

export function readLocalSupportThreads(): SupportThread[] {
  try {
    const raw = localStorage.getItem(SUPPORT_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SupportThread[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSupportThreads(threads: SupportThread[]): void {
  try {
    localStorage.setItem(SUPPORT_LOCAL_KEY, JSON.stringify(threads));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeMessages(
  localMsgs: SupportMessage[],
  remoteMsgs: SupportMessage[]
): SupportMessage[] {
  const byId = new Map<string, SupportMessage>();
  for (const m of localMsgs) {
    byId.set(m.id, m);
  }
  for (const m of remoteMsgs) {
    byId.set(m.id, m);
  }
  return Array.from(byId.values()).sort((a, b) =>
    a.createdAtIso.localeCompare(b.createdAtIso)
  );
}

function upsertLocalThread(
  threadInfo: Omit<SupportThread, 'messages'>,
  newMessages: SupportMessage[] = []
): SupportThread {
  const threads = readLocalSupportThreads();
  const idx = threads.findIndex((t) => t.id === threadInfo.id);
  const existing = idx > -1 ? threads[idx] : null;
  const merged: SupportThread = {
    ...threadInfo,
    emailAlertSent: Boolean(threadInfo.emailAlertSent || existing?.emailAlertSent),
    messages: mergeMessages(existing?.messages ?? [], newMessages),
  };
  if (idx > -1) {
    threads[idx] = merged;
  } else {
    threads.unshift(merged);
  }
  threads.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
  writeLocalSupportThreads(threads);
  return merged;
}

export function getLocalSupportThread(threadId: string): SupportThread | null {
  return readLocalSupportThreads().find((t) => t.id === threadId) ?? null;
}

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `id_${Date.now().toString(36)}`;
}

export async function initializeCustomerSupportThread(
  user: User
): Promise<SupportThread> {
  const threadId = sanitizeFirestoreId(user.uid);
  const customerName = (
    user.displayName ||
    user.email?.split('@')[0] ||
    'Customer'
  )
    .trim()
    .slice(0, 120);
  const rawEmail = (user.email || 'customer@vaporginn.com').trim();
  const customerEmail = (
    rawEmail.length >= 3 ? rawEmail : 'customer@vaporginn.com'
  ).slice(0, 200);
  const nowIso = new Date().toISOString();

  const welcomeMessage: SupportMessage = {
    id: 'msg_welcome_greeting',
    threadId,
    senderRole: 'bot',
    senderName: 'Vapor Ginn Support',
    text: SUPPORT_COPY.WELCOME_GREETING,
    createdAtIso: nowIso,
  };

  // Check local first so existing messages aren't overwritten
  const existingLocal = getLocalSupportThread(threadId);
  const localThread = upsertLocalThread(
    {
      id: threadId,
      customerUid: user.uid,
      customerName,
      customerEmail,
      status: existingLocal?.status ?? 'open',
      lastMessagePreview:
        existingLocal?.lastMessagePreview ??
        SUPPORT_COPY.WELCOME_GREETING.slice(0, 280),
      needsReply: existingLocal?.needsReply ?? false,
      emailAlertSent: existingLocal?.emailAlertSent ?? false,
      updatedAtIso: existingLocal?.updatedAtIso ?? nowIso,
    },
    existingLocal && existingLocal.messages.length > 0 ? [] : [welcomeMessage]
  );

  // Sync to Firestore if missing
  const threadRef = doc(db, 'supportThreads', threadId);
  try {
    const snap = await getDoc(threadRef);
    if (!snap.exists()) {
      await setDoc(threadRef, {
        id: threadId,
        customerUid: user.uid,
        customerName,
        customerEmail,
        status: 'open',
        lastMessagePreview: SUPPORT_COPY.WELCOME_GREETING.slice(0, 280),
        needsReply: false,
        emailAlertSent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const msgRef = doc(db, 'supportThreads', threadId, 'messages', welcomeMessage.id);
    const msgSnap = await getDoc(msgRef);
    if (!msgSnap.exists()) {
      await setDoc(msgRef, {
        id: welcomeMessage.id,
        threadId,
        senderRole: 'bot',
        senderName: 'Vapor Ginn Support',
        text: SUPPORT_COPY.WELCOME_GREETING,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.warn('Support thread Firestore init warning:', error);
  }

  return localThread;
}

export async function sendCustomerSupportReply(params: {
  user: User;
  text: string;
  includeAutoSyncReply: boolean;
}): Promise<{ customerMessage: SupportMessage; botMessage: SupportMessage | null }> {
  const { user, text, includeAutoSyncReply } = params;
  const threadId = sanitizeFirestoreId(user.uid);
  const trimmedText = text.trim().slice(0, 1800);
  const customerName = (
    user.displayName ||
    user.email?.split('@')[0] ||
    'Customer'
  )
    .trim()
    .slice(0, 120);
  const rawEmail = (user.email || 'customer@vaporginn.com').trim();
  const customerEmail = (
    rawEmail.length >= 3 ? rawEmail : 'customer@vaporginn.com'
  ).slice(0, 200);

  const now = Date.now();
  const customerMsgId = sanitizeFirestoreId(
    `msg_c_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`
  );
  const customerMessage: SupportMessage = {
    id: customerMsgId,
    threadId,
    senderRole: 'customer',
    senderName: customerName,
    text: trimmedText,
    createdAtIso: new Date(now).toISOString(),
  };

  let botMessage: SupportMessage | null = null;
  if (includeAutoSyncReply) {
    const botMsgId = sanitizeFirestoreId(
      `msg_b_${(now + 1).toString(36)}_${Math.random().toString(36).slice(2, 6)}`
    );
    botMessage = {
      id: botMsgId,
      threadId,
      senderRole: 'bot',
      senderName: 'Vapor Ginn Support',
      text: SUPPORT_COPY.SYNC_AUTO_REPLY,
      createdAtIso: new Date(now + 2).toISOString(),
    };
  }

  const newMsgs = botMessage ? [customerMessage, botMessage] : [customerMessage];
  const existingLocal = getLocalSupportThread(threadId);
  upsertLocalThread(
    {
      id: threadId,
      customerUid: user.uid,
      customerName,
      customerEmail,
      status: 'waiting',
      lastMessagePreview: trimmedText.slice(0, 280),
      needsReply: true,
      emailAlertSent: existingLocal?.emailAlertSent ?? false,
      updatedAtIso: new Date(now + 2).toISOString(),
    },
    newMsgs
  );

  // Sync to Firestore
  try {
    const threadRef = doc(db, 'supportThreads', threadId);
    const snap = await getDoc(threadRef);
    if (!snap.exists()) {
      await setDoc(threadRef, {
        id: threadId,
        customerUid: user.uid,
        customerName,
        customerEmail,
        status: 'waiting',
        lastMessagePreview: trimmedText.slice(0, 280),
        needsReply: true,
        emailAlertSent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await setDoc(
      doc(db, 'supportThreads', threadId, 'messages', customerMessage.id),
      {
        id: customerMessage.id,
        threadId,
        senderRole: 'customer',
        senderName: customerName,
        text: trimmedText,
        createdAt: serverTimestamp(),
      }
    );

    if (botMessage) {
      await setDoc(
        doc(db, 'supportThreads', threadId, 'messages', botMessage.id),
        {
          id: botMessage.id,
          threadId,
          senderRole: 'bot',
          senderName: 'Vapor Ginn Support',
          text: botMessage.text,
          createdAt: serverTimestamp(),
        }
      );
    }

    await updateDoc(threadRef, {
      status: 'waiting',
      lastMessagePreview: trimmedText.slice(0, 280),
      needsReply: true,
      emailAlertSent: existingLocal?.emailAlertSent ?? false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Customer support Firestore write warning:', error);
  }

  return { customerMessage, botMessage };
}

export async function markThreadEmailAlertSent(threadId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(threadId);
  const local = getLocalSupportThread(safeId);
  if (local) {
    upsertLocalThread({
      ...local,
      emailAlertSent: true,
    });
  }
  if (!auth.currentUser) return;
  try {
    await updateDoc(doc(db, 'supportThreads', safeId), {
      emailAlertSent: true,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Best-effort sync
  }
}

export function subscribeCustomerSupportMessages(
  userId: string,
  onUpdate: (thread: SupportThread | null) => void
): Unsubscribe {
  const safeId = sanitizeFirestoreId(userId);

  const emitMerged = (remoteThread?: Partial<SupportThread>, remoteMsgs?: SupportMessage[]) => {
    const local = getLocalSupportThread(safeId);
    if (!local && !remoteThread) {
      onUpdate(null);
      return;
    }
    const merged: SupportThread = {
      id: safeId,
      customerUid: remoteThread?.customerUid ?? local?.customerUid ?? userId,
      customerName: remoteThread?.customerName ?? local?.customerName ?? 'Customer',
      customerEmail:
        remoteThread?.customerEmail ?? local?.customerEmail ?? 'customer@vaporginn.com',
      status: remoteThread?.status ?? local?.status ?? 'open',
      lastMessagePreview:
        remoteThread?.lastMessagePreview ?? local?.lastMessagePreview ?? '',
      needsReply: remoteThread?.needsReply ?? local?.needsReply ?? false,
      emailAlertSent: Boolean(remoteThread?.emailAlertSent || local?.emailAlertSent),
      updatedAtIso:
        remoteThread?.updatedAtIso ?? local?.updatedAtIso ?? new Date().toISOString(),
      messages: mergeMessages(local?.messages ?? [], remoteMsgs ?? []),
    };
    onUpdate(merged);
  };

  let latestThreadMeta: Partial<SupportThread> | undefined;
  let latestRemoteMsgs: SupportMessage[] = [];

  emitMerged();

  const unsubThread = onSnapshot(
    doc(db, 'supportThreads', safeId),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        latestThreadMeta = {
          id: snap.id,
          customerUid: String(d.customerUid ?? userId),
          customerName: String(d.customerName ?? 'Customer'),
          customerEmail: String(d.customerEmail ?? 'customer@vaporginn.com'),
          status: (d.status as SupportThreadStatus) ?? 'open',
          lastMessagePreview: String(d.lastMessagePreview ?? ''),
          needsReply: Boolean(d.needsReply),
          emailAlertSent: Boolean(d.emailAlertSent),
          updatedAtIso: toIsoString(d.updatedAt),
        };
      }
      emitMerged(latestThreadMeta, latestRemoteMsgs);
    },
    () => {
      emitMerged(latestThreadMeta, latestRemoteMsgs);
    }
  );

  const msgsQuery = query(
    collection(db, 'supportThreads', safeId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  const unsubMsgs = onSnapshot(
    msgsQuery,
    (snap) => {
      latestRemoteMsgs = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          threadId: safeId,
          senderRole: (d.senderRole as SupportSenderRole) ?? 'bot',
          senderName: String(d.senderName ?? 'Support'),
          text: String(d.text ?? ''),
          createdAtIso: toIsoString(d.createdAt),
        };
      });
      emitMerged(latestThreadMeta, latestRemoteMsgs);
    },
    () => {
      emitMerged(latestThreadMeta, latestRemoteMsgs);
    }
  );

  return () => {
    unsubThread();
    unsubMsgs();
  };
}

export function isVerifiedPrimaryAdmin(user: User | null): boolean {
  return Boolean(
    user && user.emailVerified && user.email === ADMIN_PRIMARY_EMAIL
  );
}

export function subscribeOwnerSupportThreads(
  user: User | null,
  onUpdate: (threads: SupportThread[]) => void
): Unsubscribe {
  const mergeWithLocal = (remoteThreads: SupportThread[]) => {
    const localThreads = readLocalSupportThreads();
    const map = new Map<string, SupportThread>();
    for (const lt of localThreads) {
      map.set(lt.id, lt);
    }
    for (const rt of remoteThreads) {
      const existing = map.get(rt.id);
      map.set(rt.id, {
        ...rt,
        emailAlertSent: Boolean(rt.emailAlertSent || existing?.emailAlertSent),
        messages: mergeMessages(existing?.messages ?? [], rt.messages),
      });
    }
    const merged = Array.from(map.values()).sort((a, b) =>
      b.updatedAtIso.localeCompare(a.updatedAtIso)
    );
    onUpdate(merged);
  };

  mergeWithLocal([]);

  if (!isVerifiedPrimaryAdmin(user)) {
    return () => {};
  }

  const threadsQuery = query(
    collection(db, 'supportThreads'),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    threadsQuery,
    (snap) => {
      const remote: SupportThread[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          customerUid: String(d.customerUid ?? docSnap.id),
          customerName: String(d.customerName ?? 'Customer'),
          customerEmail: String(d.customerEmail ?? 'customer@vaporginn.com'),
          status: (d.status as SupportThreadStatus) ?? 'open',
          lastMessagePreview: String(d.lastMessagePreview ?? ''),
          needsReply: Boolean(d.needsReply),
          emailAlertSent: Boolean(d.emailAlertSent),
          updatedAtIso: toIsoString(d.updatedAt),
          messages: [],
        };
      });
      mergeWithLocal(remote);
    },
    () => {
      mergeWithLocal([]);
    }
  );
}

export function subscribeOwnerSelectedThreadMessages(
  threadId: string | null,
  user: User | null,
  onMessages: (messages: SupportMessage[]) => void
): Unsubscribe {
  if (!threadId) {
    onMessages([]);
    return () => {};
  }

  const safeId = sanitizeFirestoreId(threadId);
  const local = getLocalSupportThread(safeId);
  onMessages(local?.messages ?? []);

  if (!isVerifiedPrimaryAdmin(user)) {
    return () => {};
  }

  const msgsQuery = query(
    collection(db, 'supportThreads', safeId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  return onSnapshot(
    msgsQuery,
    (snap) => {
      const remoteMsgs: SupportMessage[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          threadId: safeId,
          senderRole: (d.senderRole as SupportSenderRole) ?? 'customer',
          senderName: String(d.senderName ?? 'Support'),
          text: String(d.text ?? ''),
          createdAtIso: toIsoString(d.createdAt),
        };
      });
      const currentLocal = getLocalSupportThread(safeId);
      onMessages(mergeMessages(currentLocal?.messages ?? [], remoteMsgs));
    },
    () => {
      const currentLocal = getLocalSupportThread(safeId);
      onMessages(currentLocal?.messages ?? []);
    }
  );
}

export async function fetchOwnerSupportThreadCount(
  user: User | null
): Promise<SupportThread[]> {
  const local = readLocalSupportThreads();
  if (!isVerifiedPrimaryAdmin(user)) return local;
  try {
    const snap = await getDocs(
      query(collection(db, 'supportThreads'), orderBy('updatedAt', 'desc'), limit(50))
    );
    const map = new Map<string, SupportThread>();
    for (const t of local) map.set(t.id, t);
    for (const dSnap of snap.docs) {
      const d = dSnap.data();
      const existing = map.get(dSnap.id);
      map.set(dSnap.id, {
        id: dSnap.id,
        customerUid: String(d.customerUid ?? dSnap.id),
        customerName: String(d.customerName ?? 'Customer'),
        customerEmail: String(d.customerEmail ?? 'customer@vaporginn.com'),
        status: (d.status as SupportThreadStatus) ?? 'open',
        lastMessagePreview: String(d.lastMessagePreview ?? ''),
        needsReply: Boolean(d.needsReply),
        emailAlertSent: Boolean(d.emailAlertSent || existing?.emailAlertSent),
        updatedAtIso: toIsoString(d.updatedAt),
        messages: existing?.messages ?? [],
      });
    }
    return Array.from(map.values());
  } catch {
    return local;
  }
}

export async function sendOwnerSupportReply(params: {
  thread: SupportThread;
  text: string;
  user: User | null;
}): Promise<SupportMessage> {
  const { thread, text, user } = params;
  const safeId = sanitizeFirestoreId(thread.id);
  const trimmedText = text.trim().slice(0, 1800);
  const now = Date.now();
  const msgId = sanitizeFirestoreId(
    `msg_o_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`
  );

  const ownerMessage: SupportMessage = {
    id: msgId,
    threadId: safeId,
    senderRole: 'owner',
    senderName: 'Vapor Ginn Team',
    text: trimmedText,
    createdAtIso: new Date(now).toISOString(),
  };

  upsertLocalThread(
    {
      id: safeId,
      customerUid: thread.customerUid,
      customerName: thread.customerName,
      customerEmail: thread.customerEmail,
      status: 'replied',
      lastMessagePreview: trimmedText.slice(0, 280),
      needsReply: false,
      emailAlertSent: thread.emailAlertSent,
      updatedAtIso: ownerMessage.createdAtIso,
    },
    [ownerMessage]
  );

  if (isVerifiedPrimaryAdmin(user)) {
    try {
      await setDoc(doc(db, 'supportThreads', safeId, 'messages', msgId), {
        id: msgId,
        threadId: safeId,
        senderRole: 'owner',
        senderName: 'Vapor Ginn Team',
        text: trimmedText,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'supportThreads', safeId), {
        status: 'replied',
        lastMessagePreview: trimmedText.slice(0, 280),
        needsReply: false,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.warn('Owner support reply Firestore write warning:', error);
    }
  }

  return ownerMessage;
}

export async function updateSupportThreadStatus(params: {
  thread: SupportThread;
  status: SupportThreadStatus;
  user: User | null;
}): Promise<void> {
  const { thread, status, user } = params;
  const safeId = sanitizeFirestoreId(thread.id);
  const needsReply = status === 'waiting';

  upsertLocalThread({
    id: safeId,
    customerUid: thread.customerUid,
    customerName: thread.customerName,
    customerEmail: thread.customerEmail,
    status,
    lastMessagePreview: thread.lastMessagePreview,
    needsReply,
    emailAlertSent: thread.emailAlertSent,
    updatedAtIso: new Date().toISOString(),
  });

  if (isVerifiedPrimaryAdmin(user)) {
    try {
      await updateDoc(doc(db, 'supportThreads', safeId), {
        status,
        needsReply,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.warn('Owner support status update warning:', error);
    }
  }
}

// --- PowerPoint / Keynote Presentations Hybrid Persistence ---

export const PRESENTATIONS_LOCAL_KEY = 'vg_store_presentations_v1';
const DELETED_PRESENTATIONS_KEY = 'vg_deleted_presentation_ids_v1';

export function readLocalPresentations(): PresentationDeck[] {
  try {
    const raw = localStorage.getItem(PRESENTATIONS_LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PresentationDeck[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_PRESENTATIONS;
}

export function writeLocalPresentations(decks: PresentationDeck[]): void {
  try {
    localStorage.setItem(PRESENTATIONS_LOCAL_KEY, JSON.stringify(decks));
  } catch {
    // Ignore storage quota issues
  }
}

export function readDeletedPresentationIds(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_PRESENTATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordDeletedPresentationId(id: string): void {
  try {
    const next = Array.from(new Set([...readDeletedPresentationIds(), id]));
    localStorage.setItem(DELETED_PRESENTATIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function clearDeletedPresentationIds(): void {
  try {
    localStorage.removeItem(DELETED_PRESENTATIONS_KEY);
  } catch {
    // Ignore
  }
}

function sanitizeSlideForStorage(slide: PresentationSlide, idx: number): PresentationSlide {
  return {
    id: sanitizeFirestoreId(slide.id || `slide_${idx + 1}`),
    layout: slide.layout,
    eyebrow: (slide.eyebrow || '').trim().slice(0, 80),
    title: (slide.title || `Slide ${idx + 1}`).trim().slice(0, 160),
    body: (slide.body || '').trim().slice(0, 600),
    bullets: (slide.bullets || [])
      .map((b) => b.trim().slice(0, 240))
      .filter(Boolean)
      .slice(0, 8),
    metrics: (slide.metrics || [])
      .filter((m) => m.label.trim() || m.value.trim())
      .map((m) => ({
        label: m.label.trim().slice(0, 60),
        value: m.value.trim().slice(0, 40),
      }))
      .slice(0, 6),
    ...(slide.imageUrl ? { imageUrl: slide.imageUrl } : {}),
    ...(slide.speakerNotes ? { speakerNotes: slide.speakerNotes.trim().slice(0, 600) } : {}),
  };
}

export function sanitizePresentationDeck(deck: PresentationDeck): PresentationDeck {
  const validThemes: PresentationThemeId[] = [
    'obsidian-teal',
    'arctic-light',
    'midnight-violet',
    'carbon-slate',
  ];
  const theme = validThemes.includes(deck.theme) ? deck.theme : 'obsidian-teal';
  const slides = (deck.slides || []).slice(0, 40).map(sanitizeSlideForStorage);

  return {
    id: sanitizeFirestoreId(deck.id),
    title: (deck.title || 'Untitled Presentation').trim().slice(0, 160),
    subtitle: (deck.subtitle || '').trim().slice(0, 300),
    category: (deck.category || 'Keynote Deck').trim().slice(0, 60),
    authorName: (deck.authorName || 'Vapor Ginn Team').trim().slice(0, 120),
    theme,
    published: Boolean(deck.published),
    featured: Boolean(deck.featured),
    ...(deck.sourceFileName
      ? { sourceFileName: deck.sourceFileName.trim().slice(0, 200) }
      : {}),
    publishedAt: (deck.publishedAt || '2026').trim().slice(0, 40),
    updatedAtIso: deck.updatedAtIso || new Date().toISOString(),
    slides:
      slides.length > 0
        ? slides
        : [
            {
              id: 'slide_1',
              layout: 'title-cover',
              eyebrow: 'Presentation',
              title: (deck.title || 'Presentation').slice(0, 140),
              body: '',
              bullets: [],
              metrics: [],
            },
          ],
  };
}

export function subscribePresentations(
  user: User | null,
  onUpdate: (decks: PresentationDeck[]) => void
): Unsubscribe {
  const emitMerged = (remoteDecks: PresentationDeck[]) => {
    const localDecks = readLocalPresentations();
    const deletedIds = new Set(readDeletedPresentationIds());
    const map = new Map<string, PresentationDeck>();

    for (const ld of localDecks) {
      if (!deletedIds.has(ld.id)) {
        map.set(ld.id, ld);
      }
    }
    for (const rd of remoteDecks) {
      if (!deletedIds.has(rd.id)) {
        const localMatch = map.get(rd.id);
        if (!localMatch || rd.updatedAtIso >= localMatch.updatedAtIso) {
          map.set(rd.id, rd);
        }
      }
    }

    const merged = Array.from(map.values()).sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.updatedAtIso.localeCompare(a.updatedAtIso);
    });
    onUpdate(merged);
  };

  emitMerged([]);

  if (!user) {
    return () => {};
  }

  const isAdminUser = isVerifiedPrimaryAdmin(user);
  const q = isAdminUser
    ? query(collection(db, 'presentations'), orderBy('updatedAt', 'desc'), limit(25))
    : query(
        collection(db, 'presentations'),
        where('published', '==', true),
        limit(25)
      );

  return onSnapshot(
    q,
    (snap) => {
      const remote: PresentationDeck[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return sanitizePresentationDeck({
          id: docSnap.id,
          title: String(d.title ?? 'Presentation'),
          subtitle: String(d.subtitle ?? ''),
          category: String(d.category ?? 'Keynote Deck'),
          authorName: String(d.authorName ?? 'Vapor Ginn Team'),
          theme: (d.theme as PresentationThemeId) ?? 'obsidian-teal',
          published: Boolean(d.published),
          featured: Boolean(d.featured),
          sourceFileName:
            typeof d.sourceFileName === 'string' ? d.sourceFileName : undefined,
          publishedAt: String(d.publishedAt ?? '2026'),
          updatedAtIso: toIsoString(d.updatedAt),
          slides: Array.isArray(d.slides)
            ? (d.slides as PresentationSlide[])
            : [],
        });
      });
      emitMerged(remote);
    },
    () => {
      emitMerged([]);
    }
  );
}

export async function savePresentationToFirestore(
  deck: PresentationDeck,
  user: User | null
): Promise<{ syncedToCloud: boolean; warning?: string }> {
  const sanitized = sanitizePresentationDeck(deck);

  if (!isVerifiedPrimaryAdmin(user)) {
    return { syncedToCloud: false };
  }

  const payload = {
    id: sanitized.id,
    title: sanitized.title,
    subtitle: sanitized.subtitle,
    category: sanitized.category,
    authorName: sanitized.authorName,
    theme: sanitized.theme,
    published: sanitized.published,
    featured: sanitized.featured,
    ...(sanitized.sourceFileName ? { sourceFileName: sanitized.sourceFileName } : {}),
    publishedAt: sanitized.publishedAt,
    slides: sanitized.slides,
    updatedAt: serverTimestamp(),
  };

  const approxBytes = new Blob([JSON.stringify(payload)]).size;
  if (approxBytes > 850_000) {
    return {
      syncedToCloud: false,
      warning: 'Deck saved locally. Reduce image count or resolution to sync above cloud size limit.',
    };
  }

  try {
    await setDoc(doc(db, 'presentations', sanitized.id), payload);
    return { syncedToCloud: true };
  } catch (error) {
    console.warn('Presentation Firestore write warning:', error);
    return {
      syncedToCloud: false,
      warning: 'Saved locally on this device (cloud sync skipped).',
    };
  }
}

export async function deletePresentationFromFirestore(
  deckId: string,
  user: User | null
): Promise<void> {
  const safeId = sanitizeFirestoreId(deckId);
  recordDeletedPresentationId(safeId);
  if (!isVerifiedPrimaryAdmin(user)) return;
  try {
    await deleteDoc(doc(db, 'presentations', safeId));
  } catch (error) {
    console.warn('Presentation Firestore delete warning:', error);
  }
}

