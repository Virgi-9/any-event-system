export function cn(...inputs: (string | boolean | undefined | null | Record<string, boolean>)[]): string {
    return inputs
        .flat()
        .filter(Boolean)
        .map((item) => {
            if (typeof item === 'object' && item !== null) {
                return Object.entries(item)
                    .filter(([, value]) => Boolean(value))
                    .map(([key]) => key)
                    .join(' ');
            }
            return item;
        })
        .join(' ')
        .trim();
}
