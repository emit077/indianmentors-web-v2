import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import type { CoinLedgerEntry, CoinLedgerQuery, CoinLedgerResult, CoinPack, CoinWallet } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function stringValue(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (value == null) return fallback;
  return String(value);
}

function firstMessage(data: Record<string, unknown>): string | null {
  for (const key of ['message', 'detail', 'error']) {
    const value = data[key];
    if (typeof value === 'string' && value.trim()) return value;
    if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  }
  for (const value of Object.values(data)) {
    if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  }
  return null;
}

export function coinErrorMessage(error: unknown, fallback: string): string {
  if (isRecord(error) && 'response' in error && isRecord(error.response) && isRecord(error.response.data)) {
    return firstMessage(error.response.data) ?? fallback;
  }
  return fallback;
}

function messageFrom(payload: unknown, fallback: string): string {
  if (!isRecord(payload)) return fallback;
  return firstMessage(payload) ?? fallback;
}

function normalizePack(value: unknown): CoinPack | null {
  if (!isRecord(value)) return null;
  const id = value.id ?? value.pack_id;
  if (typeof id !== 'string' && typeof id !== 'number') return null;
  return {
    id,
    name: stringValue(value.name, 'Coin pack'),
    coins: numberValue(value.coins),
    bonusCoins: numberValue(value.bonus_coins ?? value.bonusCoins),
    price: numberValue(value.price),
    currency: stringValue(value.currency, 'INR'),
    description: stringValue(value.description)
  };
}

function normalizeWallet(payload: unknown): CoinWallet {
  const data = isRecord(payload) ? payload : {};
  const wallet = isRecord(data.wallet) ? data.wallet : data;
  const rawPacks = Array.isArray(wallet.packs) ? wallet.packs : Array.isArray(data.packs) ? data.packs : [];
  return {
    balance: numberValue(wallet.balance),
    totalCredit: numberValue(wallet.total_credit ?? wallet.totalCredit),
    totalDebit: numberValue(wallet.total_debit ?? wallet.totalDebit),
    packs: rawPacks.map(normalizePack).filter((pack): pack is CoinPack => pack !== null)
  };
}

function normalizeEntryType(value: unknown): 'credit' | 'debit' {
  const text = stringValue(value).toLowerCase();
  if (text === 'debit' || text === 'dr') return 'debit';
  return 'credit';
}

function normalizeEntry(value: unknown, index: number): CoinLedgerEntry | null {
  if (!isRecord(value)) return null;
  const id = value.id ?? value.entry_id ?? index;
  if (typeof id !== 'string' && typeof id !== 'number') return null;
  const balance = value.balance_after ?? value.balanceAfter;
  return {
    id,
    entryType: normalizeEntryType(value.entry_type ?? value.entryType ?? value.type),
    coins: numberValue(value.coins ?? value.amount),
    balanceAfter: balance == null || balance === '' ? null : numberValue(balance),
    description: stringValue(value.description ?? value.note ?? value.remarks, 'Coin activity'),
    reference: stringValue(value.reference ?? value.reference_id ?? value.transaction_id),
    createdAt: stringValue(value.created_at ?? value.createdAt ?? value.date)
  };
}

function normalizeLedger(payload: unknown): CoinLedgerResult {
  const data = isRecord(payload) ? payload : {};
  const rawEntries = Array.isArray(payload)
    ? payload
    : Array.isArray(data.entries)
      ? data.entries
      : Array.isArray(data.records)
        ? data.records
        : Array.isArray(data.results)
          ? data.results
          : Array.isArray(data.ledger)
            ? data.ledger
            : [];
  const entries = rawEntries.map(normalizeEntry).filter((entry): entry is CoinLedgerEntry => entry !== null);
  const total = numberValue(data.total ?? data.count, entries.length);
  const totalPages = Math.max(1, numberValue(data.total_pages ?? data.totalPages, 1));
  return { entries, total, totalPages };
}

export async function fetchWallet(): Promise<CoinWallet> {
  const payload = await api.get<unknown>(URLS.COIN_WALLET);
  return normalizeWallet(payload);
}

export async function fetchLedger(query: CoinLedgerQuery): Promise<CoinLedgerResult> {
  const params: Record<string, string | number> = {
    page: query.page,
    q: query.q
  };
  if (query.entryType !== 'all') params.entry_type = query.entryType;
  const payload = await api.get<unknown>(URLS.COIN_LEDGER, { params, signal: query.signal });
  return normalizeLedger(payload);
}

export async function purchasePack(packId: string | number): Promise<string> {
  const payload = await api.post<unknown>(URLS.COIN_PURCHASE, { pack_id: packId });
  return messageFrom(payload, 'Coins added to your balance.');
}
