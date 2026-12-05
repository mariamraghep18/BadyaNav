import { useCallback, useEffect, useRef, useState } from 'react';
import type { DeviceGpsPosition } from '@/types';

export type GpsStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unsupported'
  | 'unavailable';

export function useDeviceGps() {
  const [status, setStatus] = useState<GpsStatus>(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return 'unsupported';
    }
    return 'idle';
  });
  const [position, setPosition] = useState<DeviceGpsPosition | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stopWatching = useCallback(() => {
    if (
      watchIdRef.current !== null &&
      typeof navigator !== 'undefined' &&
      'geolocation' in navigator
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  useEffect(() => stopWatching, [stopWatching]);

  const requestGpsLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatus('unsupported');
      return;
    }

    stopWatching();
    setStatus('requesting');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracyMeters: Number.isFinite(pos.coords.accuracy)
            ? Math.round(pos.coords.accuracy)
            : null,
          updatedAt: new Date().toISOString(),
        });
        setStatus('granted');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
        } else {
          setStatus('unavailable');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 15000,
      },
    );
  }, [stopWatching]);

  const clearGpsLocation = useCallback(() => {
    stopWatching();
    setPosition(null);
    setStatus(
      typeof navigator === 'undefined' || !('geolocation' in navigator)
        ? 'unsupported'
        : 'idle',
    );
  }, [stopWatching]);

  return {
    gpsStatus: status,
    gpsPosition: position,
    requestGpsLocation,
    stopWatching,
    clearGpsLocation,
  };
}
