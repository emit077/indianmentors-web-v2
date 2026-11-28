function formatCoins(amount: number) {
    return new Intl.NumberFormat('en-IN').format(amount);
}

export const $format = {
    mobileFormat: (value: string) => {
        const countryCode = "+91 ";
        return countryCode + value;
    },
    booleanFormat: (value: boolean) => {
        return value ? "Yes" : "No";
    },
    formatCoins,
    entryTypeLabel: (entryType: 'credit' | 'debit') => {
        return entryType === 'credit' ? 'Credit' : 'Debit';
    },
    formatSignedCoins: (entryType: 'credit' | 'debit', amount: number) => {
        const sign = entryType === 'credit' ? '+' : '−';
        return `${sign}${formatCoins(amount)}`;
    },
    formatMoney: (amount: number, currency = 'INR') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency,
            maximumFractionDigits: 0
        }).format(amount);
    },
    formatCoinDate: (value: string) => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return new Intl.DateTimeFormat('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },
    packTotalCoins: (pack: { coins: number; bonusCoins: number }) => {
        return pack.coins + pack.bonusCoins;
    },
} as const;

export default $format;
