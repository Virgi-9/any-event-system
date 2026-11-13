import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, AlertCircle, RefreshCw, ImagePlus, XCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { scanImageWithZXing } from './imageQrDecoder';

interface QrCameraScannerProps {
    onScan: (decodedText: string) => void;
    onSwitchToManual: () => void;
}

export function QrCameraScanner({ onScan, onSwitchToManual }: QrCameraScannerProps) {
    const scannerRef = useRef<any>(null);
    const containerId = 'qr-reader-region';

    const [cameraError, setCameraError] = useState<string | null>(null);
    const [isStarting, setIsStarting] = useState(true);
    const [imageScanError, setImageScanError] = useState<string | null>(null);
    const [imageScanSuccess, setImageScanSuccess] = useState<string | null>(null);
    const [isImageScanning, setIsImageScanning] = useState(false);

    // Keep latest onScan in a ref so the effect never needs to re-run when it changes
    const onScanRef = useRef(onScan);
    useEffect(() => {
        onScanRef.current = onScan;
    }, [onScan]);

    // Cooldown guard to prevent the same code from being submitted multiple times
    const cooldownRef = useRef(false);
    const lastScannedRef = useRef('');

    const handleDetected = useCallback((decodedText: string) => {
        if (cooldownRef.current) return;
        if (decodedText === lastScannedRef.current) return;

        cooldownRef.current = true;
        lastScannedRef.current = decodedText;
        onScanRef.current(decodedText);

        // Reset cooldown after 2.5 seconds so a new scan can be attempted
        setTimeout(() => {
            cooldownRef.current = false;
            lastScannedRef.current = '';
        }, 2500);
    }, []);

    useEffect(() => {
        let isMounted = true;

        const startScanning = async () => {
            try {
                setIsStarting(true);
                setCameraError(null);

                const { Html5Qrcode } = await import('html5-qrcode');
                if (!isMounted) return;

                const html5QrCode = new Html5Qrcode(containerId);
                scannerRef.current = html5QrCode;

                // Without qrbox constraint, html5-qrcode scans the FULL camera stream
                // and eliminates the misaligned internal shader lines.
                const config = {
                    fps: 15,
                    aspectRatio: 1.0,
                };

                await html5QrCode.start(
                    { facingMode: 'environment' },
                    config,
                    (decodedText: string) => {
                        if (isMounted) {
                            handleDetected(decodedText);
                        }
                    },
                    () => {
                        // QR code scanning frame attempt; ignore non-detections
                    }
                );

                if (isMounted) {
                    setIsStarting(false);
                }
            } catch (err: any) {
                if (isMounted) {
                    setIsStarting(false);
                    const errorMsg =
                        err?.name === 'NotAllowedError' || err?.message?.includes('Permission')
                            ? 'Izin akses kamera ditolak oleh browser. Silakan aktifkan izin kamera atau gunakan pencarian manual.'
                            : 'Kamera tidak terdeteksi atau pustaka kamera sedang dimuat.';
                    setCameraError(errorMsg);
                }
            }
        };

        startScanning();

        return () => {
            isMounted = false;
            if (scannerRef.current) {
                scannerRef.current
                    .stop()
                    .catch(() => {
                        // ignore error on unmounted stop
                    })
                    .finally(() => {
                        scannerRef.current?.clear();
                    });
            }
        };
    }, [handleDetected]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageFileChange = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            setIsImageScanning(true);
            setImageScanError(null);
            setImageScanSuccess(null);

            try {
                const result = await scanImageWithZXing(file);
                setImageScanSuccess(`Berhasil membaca QR: ${result}`);
                handleDetected(result);
            } catch (err: any) {
                const rawMsg = err?.message || String(err || '');
                const msg =
                    rawMsg.includes('tidak terdeteksi') ||
                    rawMsg.includes('NotFoundException') ||
                    rawMsg.includes('No MultiFormat Readers')
                        ? 'QR code tidak terdeteksi di gambar ini. Pastikan gambar memuat QR code pass yang jelas dan tidak terpotong.'
                        : `Gagal membaca gambar: ${rawMsg || 'format tidak didukung'}`;
                setImageScanError(msg);
            } finally {
                setIsImageScanning(false);
                // Reset input value so re-uploading the same file still fires onChange
                e.target.value = '';
            }
        },
        [handleDetected]
    );

    return (
        <div className="flex flex-col items-center justify-center space-y-3 w-full">
            {/* Camera viewfinder box with clean custom corner overlay */}
            <div
                className="relative w-full aspect-square max-w-sm bg-black rounded-2xl overflow-hidden border-2 border-border shadow-lg flex flex-col items-center justify-center"
            >
                {/* Video container element for html5-qrcode */}
                <div
                    id={containerId}
                    className="w-full h-full [&>video]:w-full [&>video]:h-full [&>video]:object-cover [&_#qr-shaded-region]:hidden!"
                />

                {/* Clean, Full-Box Scanner Overlay Viewfinder */}
                <div className="absolute inset-4 pointer-events-none z-10 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-xl shadow-xs" />
                        <div className="w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-xl shadow-xs" />
                    </div>
                    {/* Animated scanning bar */}
                    <div className="w-full flex justify-center">
                        <div className="w-4/5 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse" />
                    </div>
                    <div className="flex justify-between items-end">
                        <div className="w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-xl shadow-xs" />
                        <div className="w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-xl shadow-xs" />
                    </div>
                </div>

                {isStarting && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 gap-2 z-20">
                        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Menghubungkan kamera scanner...</span>
                    </div>
                )}

                {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-background z-30 space-y-3">
                        <AlertCircle className="h-8 w-8 text-destructive" />
                        <p className="text-xs text-destructive font-medium">{cameraError}</p>
                        <Button size="sm" variant="outline" onClick={onSwitchToManual}>
                            Beralih ke Input Manual
                        </Button>
                    </div>
                )}
            </div>

            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-primary" />
                Arahkan QR code pass peserta ke dalam kotak scanner kamera.
            </p>

            {/* Image scan section */}
            <div className="w-full border-t border-border pt-3 space-y-2">
                <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
                    Atau scan dari gambar / screenshot
                </p>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture={undefined}
                    className="hidden"
                    onChange={handleImageFileChange}
                />

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 min-h-[44px]"
                    disabled={isImageScanning}
                    onClick={() => {
                        setImageScanError(null);
                        setImageScanSuccess(null);
                        fileInputRef.current?.click();
                    }}
                >
                    {isImageScanning ? (
                        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                    ) : (
                        <ImagePlus className="h-4 w-4" />
                    )}
                    {isImageScanning ? 'Memproses dan membaca QR...' : 'Pilih Gambar QR Code'}
                </Button>

                {imageScanSuccess && (
                    <div className="flex items-start gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <p className="text-[11px] text-emerald-500 font-medium leading-snug">{imageScanSuccess}</p>
                    </div>
                )}

                {imageScanError && (
                    <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2">
                        <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                        <p className="text-[11px] text-destructive leading-snug">{imageScanError}</p>
                    </div>
                )}

                <p className="text-[10px] text-muted-foreground/70 leading-relaxed">
                    Fitur testing: screenshot QR pass dari portal peserta, lalu upload di sini untuk memverifikasi.
                </p>
            </div>
        </div>
    );
}
