import { FileClock } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { useI18n } from '@/hooks';
import type { AuditLogEntry } from '@/types';
import { formatTimestamp } from '@/utils/format';

interface AuditLogsModuleProps {
  logs: AuditLogEntry[];
}

export function AuditLogsModule({ logs }: AuditLogsModuleProps) {
  const { language, pickText } = useI18n();

  return (
    <div className="space-y-2.5">
      {logs.map((entry) => (
        <Card key={entry.id} padding="sm" className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileClock className="h-4 w-4 text-[#9B7847]" aria-hidden="true" />
              <span className="text-xs font-bold font-mono text-[#3B2516]">{entry.action}</span>
              <Badge tone="neutral">{entry.module}</Badge>
            </div>
            <span className="text-[11px] text-[#6D6258]">
              {formatTimestamp(entry.timestamp, language)}
            </span>
          </div>
          <p className="text-xs text-[#1E1915]">
            {language === 'ar' ? entry.summaryAr : entry.summaryEn}
          </p>
          <p className="text-[11px] text-[#6D6258]">
            {pickText({ en: 'Actor:', ar: 'المنفّذ:' })} {entry.actorEmail} ({entry.source})
          </p>
        </Card>
      ))}
    </div>
  );
}
