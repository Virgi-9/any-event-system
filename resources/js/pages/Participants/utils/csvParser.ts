import { ColumnMapping, CSVParseResult } from '../types/importTypes';

// Helper to parse a single CSV line respecting quotes
export const parseCSVLine = (line: string, delim: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === delim && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
};

export const autoDetectMapping = (cols: string[]): ColumnMapping => {
    const mapping: ColumnMapping = {
        name: '',
        email: '',
        phone: '',
        organization: '',
        category: '',
    };

    cols.forEach((col) => {
        const lower = col.toLowerCase();
        if (
            lower.includes('nama pemain') ||
            lower.includes('nama atlet') ||
            lower.includes('nama lengkap') ||
            lower.includes('nama') ||
            lower.includes('name') ||
            lower.includes('pemain') ||
            lower.includes('atlet')
        ) {
            if (!mapping.name) mapping.name = col;
        } else if (lower.includes('email') || lower.includes('mail')) {
            if (!mapping.email) mapping.email = col;
        } else if (
            lower.includes('hp') ||
            lower.includes('phone') ||
            lower.includes('wa') ||
            lower.includes('kontak')
        ) {
            if (!mapping.phone) mapping.phone = col;
        } else if (
            lower.includes('tim') ||
            lower.includes('team') ||
            lower.includes('organisasi') ||
            lower.includes('instansi') ||
            lower.includes('catatan')
        ) {
            if (!mapping.organization) mapping.organization = col;
        } else if (
            lower.includes('kategori') ||
            lower.includes('category') ||
            lower.includes('cabang') ||
            lower.includes('divisi')
        ) {
            if (!mapping.category) mapping.category = col;
        }
    });

    if (mapping.name && !mapping.organization) {
        mapping.organization = mapping.name;
    }

    return mapping;
};

export const parseCSVDataset = (text: string, nameOfFile: string): CSVParseResult | null => {
    const lines = text
        .split(/\r\n|\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
    if (lines.length === 0) return null;

    const firstLine = lines[0];
    const delimiter = firstLine.includes(';') ? ';' : firstLine.includes('\t') ? '\t' : ',';

    let sportDetected = 'Basket Putra';
    if (firstLine.includes('|')) {
        const parts = firstLine.split('|');
        if (parts.length > 1) {
            const sport = parts[1].replace(/[,"]+/g, '').trim();
            if (sport) sportDetected = sport;
        }
    }

    let bestHeaderIdx = 0;
    let bestHeaders: string[] = [];
    let highestScore = -1;

    for (let i = 0; i < lines.length; i++) {
        const rawCols = parseCSVLine(lines[i], delimiter).map((c) =>
            c.replace(/^["']|["']$/g, '').trim()
        );
        const nonEmptyCols = rawCols.filter((c) => c.length > 0);
        if (nonEmptyCols.length < 2) continue;

        let score = 0;
        rawCols.forEach((c) => {
            const lower = c.toLowerCase();
            if (lower.includes('nama pemain') || lower.includes('nama atlet')) score += 20;
            else if (lower.includes('nama') || lower.includes('pemain') || lower.includes('name')) score += 10;
            if (lower.includes('tim') || lower.includes('team')) score += 10;
            if (lower.includes('juara') || lower.includes('no')) score += 5;
            if (lower.includes('catatan') || lower.includes('email') || lower.includes('gd')) score += 5;
        });

        if (score > highestScore) {
            highestScore = score;
            bestHeaderIdx = i;
            bestHeaders = rawCols.filter((c) => c.length > 0);
        }
    }

    if (highestScore <= 0 || bestHeaders.length === 0) {
        bestHeaderIdx = 0;
        bestHeaders = parseCSVLine(lines[0], delimiter)
            .map((c) => c.replace(/^["']|["']$/g, '').trim())
            .filter((c) => c.length > 0);
    }

    const detectedSectionTitle =
        lines[bestHeaderIdx - 1]?.replace(/[,"]+/g, '').trim() || `Baris ${bestHeaderIdx + 1}`;

    const parsedRows: Record<string, string>[] = [];
    for (let i = bestHeaderIdx + 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i], delimiter).map((v) =>
            v.replace(/^["']|["']$/g, '').trim()
        );
        const firstCell = values[0] || '';
        if (
            firstCell.includes('TOTAL') ||
            firstCell.includes('PERTANDINGAN') ||
            firstCell.includes('BAGAN') ||
            firstCell.includes('Created by')
        ) {
            if (parsedRows.length > 0) break;
            else continue;
        }

        const hasData = values.some((v) => v.length > 0 && v !== '-' && !v.includes('Sabtu,'));
        if (hasData) {
            const rowObj: Record<string, string> = {};
            bestHeaders.forEach((h, colIdx) => {
                rowObj[h] = values[colIdx] || '';
            });
            const candidateName = rowObj['NAMA PEMAIN'] || values[1] || values[0] || '';
            if (
                candidateName &&
                !candidateName.includes('Sabtu,') &&
                candidateName !== 'GD' &&
                candidateName !== '-'
            ) {
                rowObj['NAMA PEMAIN'] = candidateName;
                parsedRows.push(rowObj);
            }
        }
    }

    const mapping = autoDetectMapping(bestHeaders);

    return {
        fileName: nameOfFile,
        headers: bestHeaders,
        rawRows: parsedRows,
        detectedSectionTitle,
        defaultCategory: sportDetected,
        mapping,
    };
};
