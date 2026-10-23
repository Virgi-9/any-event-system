export interface ImportEventOption {
    id: number;
    name: string;
    slug: string;
}

export interface ColumnMapping {
    name: string;
    email: string;
    phone: string;
    organization: string;
    category: string;
}

export interface CommitResult {
    count: number;
    date: string;
}

export interface CSVParseResult {
    fileName: string;
    headers: string[];
    rawRows: Record<string, string>[];
    detectedSectionTitle: string;
    defaultCategory: string;
    mapping: ColumnMapping;
}
