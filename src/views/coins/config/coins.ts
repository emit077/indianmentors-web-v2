import type { CoinLedgerEntry, CoinPack, CoinWallet } from '../types';

const pageConfig = {
  pageHeaderConfig: {
    pageTitle: 'Coins',
    pageDescription: 'Purchase coins to access premium features and services on Indian Mentors.',
    showBackButton: true,
    breadcrumbs: [
      { title: 'Dashboard', disabled: false, to: { name: 'Default' } },
      { title: 'Coins', disabled: true }
    ]
  }
};

export const coinPacks: CoinPack[] = [
  {
    id: 'pack-100',
    name: '100',
    coins: 100,
    bonusCoins: 0,
    price: 100,
    currency: 'INR',
    description: 'Ideal for getting started.'
  },
  {
    id: 'pack-500',
    name: '500',
    coins: 500,
    bonusCoins: 0,
    price: 500,
    currency: 'INR',
    description: 'Great for regular usage.'
  },
  {
    id: 'pack-1000',
    name: '1000',
    coins: 1000,
    bonusCoins: 0,
    price: 1000,
    currency: 'INR',
    description: 'Best value for heavy users.'
  }
];

export const coinLedgerFilters = [
  { title: 'All', value: 'all' },
  { title: 'Credit', value: 'credit' },
  { title: 'Debit', value: 'debit' }
] as const;

export const dummyWallet: CoinWallet = {
  balance: 450,
  totalCredit: 800,
  totalDebit: 350,
  packs: coinPacks
};

export const dummyLedger: CoinLedgerEntry[] = [
  {
    id: 'txn-2408',
    entryType: 'debit',
    coins: 150,
    balanceAfter: 450,
    description: 'Session booking · Class 10 Mathematics',
    reference: 'SES-2408',
    createdAt: '2026-10-28T10:30:00'
  },
  {
    id: 'txn-8904',
    entryType: 'credit',
    coins: 500,
    balanceAfter: 450,
    description: 'Coin top up · 500 Coins',
    reference: 'COIN-8904',
    createdAt: '2026-10-26T16:10:00'
  },
  {
    id: 'txn-2388',
    entryType: 'debit',
    coins: 200,
    balanceAfter: 2100,
    description: 'Session booking · Class 12 Physics',
    reference: 'SES-2388',
    createdAt: '2026-10-24T18:45:00'
  },
  {
    id: 'txn-8841',
    entryType: 'credit',
    coins: 1000,
    balanceAfter: 2300,
    description: 'Coin top up · 1,000 Coins',
    reference: 'COIN-8841',
    createdAt: '2026-10-21T11:05:00'
  },
  {
    id: 'txn-2311',
    entryType: 'debit',
    coins: 80,
    balanceAfter: 1300,
    description: 'Demo session · Class 8 English',
    reference: 'SES-2311',
    createdAt: '2026-10-18T09:20:00'
  },
  {
    id: 'txn-8710',
    entryType: 'credit',
    coins: 100,
    balanceAfter: 1380,
    description: 'Coin top up · 100 Coins',
    reference: 'COIN-8710',
    createdAt: '2026-10-12T14:00:00'
  }
];

export default pageConfig;
