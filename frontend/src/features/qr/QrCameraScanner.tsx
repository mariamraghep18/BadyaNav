import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, ScanLine } from 'lucide-react';
import { Button, StateView } from '@/components/ui';
import { useI18n } from '@/hooks';

type CameraStatus = 'idle' | 'starting' | 'scanning' | 'denied' | 'unsupported';

interface QrCameraScannerProps {
  onDecoded: (rawPayload: string) => void;
}

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export function QrCameraScanner({ onDecoded }: QrCameraScannerProps) {
  const { t } = useI18n();
  const [status, setStatus] = useState<CameraStatus>('idle');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus((prev) => (prev === 'scanning' || prev === 'starting' ? 'idle' : prev));
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const startCamera = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setStatus('unsupported');
      return;
    }

    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stopCamera();
        return;
      }
      video.srcObject = stream;
      await video.play();
      setStatus('scanning');

      const nativeDetector =
        typeof window !== 'undefined' && window.BarcodeDetector
          ? new window.BarcodeDetector({ formats: ['qr_code'] })
          : null;

      let lastCheck = 0;
      const scanFrame = async (timestamp: number) => {
        if (!streamRef.current || !videoRef.current) return;
        if (timestamp - lastCheck >= 220 && videoRef.current.readyState >= 2) {
          lastCheck = timestamp;
          try {
            if (nativeDetector) {
              const found = await nativeDetector.detect(videoRef.current);
              const raw = found[0]?.rawValue;
              if (raw) {
                stopCamera();
                onDecoded(raw);
                return;
              }
            } else {
              const canvas = canvasRef.current;
              const width = videoRef.current.videoWidth;
              const height = videoRef.current.videoHeight;
              if (canvas && width > 0 && height > 0) {
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (ctx) {
                  ctx.drawImage(videoRef.current, 0, 0, width, height);
                  const imgData = ctx.getImageData(0, 0, width, height);
                  const decoded = jsQR(imgData.data, width, height);
                  if (decoded?.data) {
                    stopCamera();
                    onDecoded(decoded.data);
                    return;
                  }
                }
              }
            }
          } catch {
            // Continue scanning next animation frame
          }
        }
        rafRef.current = window.requestAnimationFrame((ts) => {
          void scanFrame(ts);
        });
      };

      rafRef.current = window.requestAnimationFrame((ts) => {
        void scanFrame(ts);
      });
    } catch {
      stopCamera();
      setStatus('denied');
    }
  }, [onDecoded, stopCamera]);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-[#D3C7B4] bg-[#26170D] aspect-[4/3] sm:aspect-[16/10] flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={status === 'scanning' ? 'h-full w-full object-cover' : 'hidden'}
        />
        <canvas ref={canvasRef} className="hidden" />

        {status === 'scanning' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-4">
            <div className="h-44 w-44 sm:h-52 sm:w-52 rounded-2xl border-2 border-[#D6BD99] shadow-[0_0_0_9999px_rgba(38,23,13,0.45)] flex items-center justify-center">
              <ScanLine className="h-8 w-8 text-[#CC783E] animate-pulse" aria-hidden="true" />
            </div>
            <p className="mt-3 rounded-full bg-[#26170D]/85 px-3 py-1 text-xs font-medium text-[#FBF9F5]">
              {t.qr.scanningActive}
            </p>
          </div>
        )}

        {status === 'idle' && (
          <div className="p-6 text-center space-y-3 max-w-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3B2516] text-[#D6BD99]">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm text-[#FBF9F5]/90">{t.qr.cameraIdle}</p>
          </div>
        )}

        {status === 'starting' && (
          <div className="p-6 text-center text-sm text-[#D6BD99]">{t.common.loading}</div>
        )}

        {(status === 'denied' || status === 'unsupported') && (
          <div className="p-4 w-full max-w-md">
            <StateView
              variant="error"
              icon={<CameraOff className="h-6 w-6" aria-hidden="true" />}
              title={
                status === 'denied' ? t.qr.permissionDeniedTitle : t.qr.cameraUnsupported
              }
              description={status === 'denied' ? t.qr.permissionDeniedBody : undefined}
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {status !== 'scanning' ? (
          <Button
            variant="primary"
            fullWidth
            leftIcon={<Camera className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              void startCamera();
            }}
          >
            {t.qr.requestCamera}
          </Button>
        ) : (
          <Button
            variant="outline"
            fullWidth
            leftIcon={<CameraOff className="h-4 w-4" aria-hidden="true" />}
            onClick={stopCamera}
          >
            {t.qr.stopCamera}
          </Button>
        )}
      </div>
    </div>
  );
}
