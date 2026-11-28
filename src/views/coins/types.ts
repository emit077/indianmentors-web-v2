export interface CoinPack {
  id: string | number;
  name: string;
  coins: number;
  bonusCoins: number;
  price: number;
  currency: string;
  description: string;
}

export interface CoinWallet {
  balance: number;
  totalCredit: number;
  totalDebit: number;
  packs: CoinPack[];
}

export type CoinEntryType = 'credit' | 'debit';

export interface CoinLedgerEntry {
  id: string | number;
  entryType: CoinEntryType;
  coins: number;
  balanceAfter: number | null;
  description: string;
  reference: string;
  createdAt: string;
}

export interface CoinLedgerQuery {
  page: number;
  q: string;
  entryType: 'all' | CoinEntryType;
  signal?: AbortSignal;
}

export interface CoinLedgerResult {
  entries: CoinLedgerEntry[];
  total: number;
  totalPages: number;
}
