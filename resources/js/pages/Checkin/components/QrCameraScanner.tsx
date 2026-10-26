import React, { useEffect, useRef, useState } from 'react';
import { Camera, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface QrCameraScannerProps {
    onScan: (decodedText: string) => void;
    onSwitchToManual: () => void;
}

export function QrCameraScanner({ onScan, onSwitchToManual }: QrCameraScannerProps) {
    const scannerRef = useRef<any>(null);
    const containerId = 'qr-reader-region';
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [isStarting, setIsStarting] = useState(true);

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

                const config = {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                };

                await html5QrCode.start(
                    { facingMode: 'environment' },
                    config,
                    (decodedText: string) => {
                        if (isMounted) {
                            onScan(decodedText);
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
    }, [onScan]);

    return (
        <div className="flex flex-col items-center justify-center space-y-3 w-full">
            <div className="relative w-full max-w-sm aspect-square bg-black/90 rounded-xl overflow-hidden border border-border shadow-inner flex flex-col items-center justify-center">
                <div id={containerId} className="w-full h-full" />

                {isStarting && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 gap-2 z-10">
                        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Menghubungkan kamera scanner...</span>
                    </div>
                )}

                {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-background z-20 space-y-3">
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
                Arahkan QR code pass peserta tepat di dalam kotak pemindai kamera.
            </p>
        </div>
    );
}
