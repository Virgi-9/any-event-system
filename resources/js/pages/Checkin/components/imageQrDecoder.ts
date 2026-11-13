export async function scanImageWithZXing(file: File): Promise<string> {
    const ZXing: any = await import('html5-qrcode/third_party/zxing-js.umd');
    const hints = new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
        ZXing.BarcodeFormat.QR_CODE,
        ZXing.BarcodeFormat.DATA_MATRIX,
        ZXing.BarcodeFormat.CODE_128,
    ]);
    hints.set(ZXing.DecodeHintType.TRY_HARDER, true);

    const reader = new ZXing.MultiFormatReader(false, hints);

    return new Promise<string>((resolve, reject) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            try {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth || img.width;
                canvas.height = img.naturalHeight || img.height;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (!ctx) {
                    return reject(new Error('Canvas 2D context not available'));
                }
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const decodeCanvas = (c: HTMLCanvasElement): string | null => {
                    try {
                        const lumSource = new ZXing.HTMLCanvasElementLuminanceSource(c);
                        const bitmap = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(lumSource));
                        const res = reader.decode(bitmap);
                        return res?.text || null;
                    } catch {
                        return null;
                    }
                };

                let decoded = decodeCanvas(canvas);
                if (decoded) return resolve(decoded);

                const maxDim = Math.max(canvas.width, canvas.height);
                if (maxDim > 1000) {
                    const scale = 1000 / maxDim;
                    const scaledCanvas = document.createElement('canvas');
                    scaledCanvas.width = Math.round(canvas.width * scale);
                    scaledCanvas.height = Math.round(canvas.height * scale);
                    const sCtx = scaledCanvas.getContext('2d', { willReadFrequently: true });
                    if (sCtx) {
                        sCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);
                        decoded = decodeCanvas(scaledCanvas);
                        if (decoded) return resolve(decoded);
                    }
                }

                const cropCanvas = document.createElement('canvas');
                const cropSize = Math.round(Math.min(canvas.width, canvas.height) * 0.75);
                cropCanvas.width = cropSize;
                cropCanvas.height = cropSize;
                const cCtx = cropCanvas.getContext('2d', { willReadFrequently: true });
                if (cCtx) {
                    const sx = Math.round((canvas.width - cropSize) / 2);
                    const sy = Math.round((canvas.height - cropSize) / 2);
                    cCtx.drawImage(canvas, sx, sy, cropSize, cropSize, 0, 0, cropSize, cropSize);
                    decoded = decodeCanvas(cropCanvas);
                    if (decoded) return resolve(decoded);
                }

                reject(new Error('QR code tidak terdeteksi pada gambar'));
            } catch (e: any) {
                reject(e);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Gagal memuat file gambar'));
        };

        img.src = objectUrl;
    });
}
