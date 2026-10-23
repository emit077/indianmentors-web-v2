export const $format = {
    mobileFormat: (value: string) => {
        const countryCode = "+91";
        return countryCode + value;
    },
    booleanFormat: (value: boolean) => {
        return value ? "Yes" : "No";
    },
} as const;

export default $format;
