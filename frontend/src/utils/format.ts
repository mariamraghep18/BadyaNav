import type { AppLanguage } from '@/types';

export function formatDistance(meters: number | null, lang: AppLanguage): string {
  if (meters === null || Number.isNaN(meters)) {
    return lang === 'ar' ? 'غير متاح (بانتظار الخريطة)' : 'Pending map graph';
  }
  if (meters < 1000) {
    const rounded = Math.round(meters);
    return lang === 'ar' ? `${rounded} م` : `${rounded} m`;
  }
  const km = (meters / 1000).toFixed(2);
  return lang === 'ar' ? `${km} كم` : `${km} km`;
}

export function formatDuration(seconds: number | null, lang: AppLanguage): string {
  if (seconds === null || Number.isNaN(seconds)) {
    return lang === 'ar' ? 'غير متاح' : 'Pending';
  }
  const minutes = Math.max(1, Math.round(seconds / 60));
  return lang === 'ar' ? `حوالي ${minutes} د` : `~${minutes} min`;
}

export function formatTimestamp(isoString: string | null, lang: AppLanguage): string {
  if (!isoString) {
    return lang === 'ar' ? 'غير محدد' : 'Never';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
