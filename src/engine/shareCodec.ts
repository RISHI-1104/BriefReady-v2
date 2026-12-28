import {
  SLOT_SHORT_LABELS,
  SharePayloadSchema,
  type BriefAnalysis,
  type BriefPreferences,
  type SharePayload,
} from '../types/brief';
import { OUT_OF_SCOPE_OPTIONS } from '../data/rules';

export const MAX_SHARE_URL_LENGTH = 2000;
const HASH_PREFIX = '#brief=';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function compressDeflateRaw(input: string): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(input);
  if (typeof CompressionStream === 'undefined') {
    throw new Error('CompressionStream is not supported in this browser.');
  }
  const stream = new Blob([encoded]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function decompressDeflateRaw(bytes: Uint8Array): Promise<string> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream is not supported in this browser.');
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Response(stream).text();
}

export function buildSharePayload(
  analysis: BriefAnalysis,
  preferences: BriefPreferences,
  title = 'Project Scope Alignment'
): SharePayload {
  const confirmed = analysis.items
    .filter((i) => i.status === 'confirmed')
    .map((i) => ({
      slot: i.slot,
      label: SLOT_SHORT_LABELS[i.slot],
      summary: i.title.replace(/^Confirmed:\s*/i, '').slice(0, 120),
    }));

  const confirmedSlots = new Set(confirmed.map((c) => c.slot));
  const forks = analysis.scopeForks
    .filter((f) => !confirmedSlots.has(f.slot))
    .slice(0, 6)
    .map((f) => ({
      id: f.id,
      slot: f.slot,
      priority: f.priority,
      question: f.question,
      options: f.options.map((o) => ({
        id: o.id,
        label: o.label,
        summary: o.summary,
        effort: o.effortDelta,
        timeline: o.timelineNote,
      })),
    }));

  const outOfScope = OUT_OF_SCOPE_OPTIONS.filter((o) => preferences.outOfScopeIds.includes(o.id)).map(
    (o) => o.label
  );

  return {
    v: 2,
    title,
    originalText: analysis.originalText.slice(0, 420),
    score: analysis.clarityScore.total,
    band: analysis.clarityScore.band,
    confirmed,
    forks,
    outOfScope,
    revisionCap: preferences.revisionCap,
  };
}

export interface EncodedShareLink {
  url: string;
  hash: string;
  length: number;
  tooLong: boolean;
}

export async function encodeShareLink(
  payload: SharePayload,
  baseUrl?: string
): Promise<EncodedShareLink> {
  const parsed = SharePayloadSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error('Share payload failed schema validation.');
  }

  const json = JSON.stringify(parsed.data);
  const compressed = await compressDeflateRaw(json);
  const token = bytesToBase64Url(compressed);
  const hash = `${HASH_PREFIX}${token}`;
  const origin =
    baseUrl ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://briefready.local/');
  const url = `${origin}${hash}`;

  return {
    url,
    hash,
    length: url.length,
    tooLong: url.length > MAX_SHARE_URL_LENGTH,
  };
}

export type DecodeShareResult =
  | { ok: true; payload: SharePayload }
  | { ok: false; error: string };

export async function decodeShareHash(hash: string): Promise<DecodeShareResult> {
  if (!hash || !hash.startsWith(HASH_PREFIX)) {
    return { ok: false, error: 'No BriefReady share hash found.' };
  }

  try {
    const token = hash.slice(HASH_PREFIX.length);
    const bytes = base64UrlToBytes(token);
    const jsonText = await decompressDeflateRaw(bytes);
    const raw = JSON.parse(jsonText);
    const parsed = SharePayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: 'Shared link data is invalid or from an unsupported version.' };
    }
    return { ok: true, payload: parsed.data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to decode shared brief link.',
    };
  }
}

export function hasBriefShareHash(): boolean {
  return typeof window !== 'undefined' && window.location.hash.startsWith(HASH_PREFIX);
}
