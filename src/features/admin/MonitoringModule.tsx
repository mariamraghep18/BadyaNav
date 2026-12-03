import { Activity, RotateCcw } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useI18n } from '@/hooks';
import { MOCK_SYSTEM_METRICS } from '@/mocks/mockAdminData';
import type { AdminWorkspaceState } from '@/types';

interface MonitoringModuleProps {
  workspace: AdminWorkspaceState;
  onResetWorkspace: () => void;
}

export function MonitoringModule({ workspace, onResetWorkspace }: MonitoringModuleProps) {
  const { language, pickText } = useI18n();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card padding="sm">
          <p className="text-xs text-[#6D6258]">{pickText({ en: 'Buildings', ar: 'المباني' })}</p>
          <p className="text-2xl font-bold text-[#3B2516]">{workspace.buildings.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-[#6D6258]">{pickText({ en: 'Floors', ar: 'الطوابق' })}</p>
          <p className="text-2xl font-bold text-[#3B2516]">{workspace.floors.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-[#6D6258]">
            {pickText({ en: 'QR Checkpoints', ar: 'نقاط QR' })}
          </p>
          <p className="text-2xl font-bold text-[#3B2516]">{workspace.checkpoints.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-[#6D6258]">
            {pickText({ en: 'Audit Events', ar: 'أحداث التدقيق' })}
          </p>
          <p className="text-2xl font-bold text-[#3B2516]">{workspace.auditLogs.length}</p>
        </Card>
      </div>

      <Card accent="brown" padding="md" className="text-xs space-y-1.5">
        <p className="font-bold text-[#1E1915]">
          {pickText({ en: 'Environment & API Configuration', ar: 'إعدادات البيئة والربط البرمجي' })}
        </p>
        <p className="text-[#5D5247]">
          VITE_API_BASE_URL:{' '}
          <span className="font-mono font-semibold">
            {appEnv.isBackendConfigured
              ? appEnv.apiBaseUrl
              : pickText({
                  en: '(unset — isolated mock services active)',
                  ar: '(غير محدد — الخدمات التجريبية المعزولة نشطة)',
                })}
          </span>
        </p>
        <p className="text-[#5D5247]">
          {pickText({ en: 'Map Data Version:', ar: 'إصدار بيانات الخريطة:' })}{' '}
          <span className="font-mono">{workspace.mapDataVersion}</span>
        </p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {MOCK_SYSTEM_METRICS.map((metric) => (
          <Card key={metric.id} padding="md" className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#1E1915]">
                  {language === 'ar' ? metric.labelAr : metric.labelEn}
                </h3>
              </div>
              <Badge
                tone={
                  metric.status === 'healthy'
                    ? 'success'
                    : metric.status === 'warning'
                      ? 'warning'
                      : 'gold'
                }
              >
                {metric.value}
              </Badge>
            </div>
            <p className="text-xs text-[#5D5247]">
              {language === 'ar' ? metric.noteAr : metric.noteEn}
            </p>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button
          size="sm"
          variant="outline"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={onResetWorkspace}
        >
          {pickText({ en: 'Reset Prototype Workspace', ar: 'إعادة ضبط بيئة العمل التجريبية' })}
        </Button>
      </div>
    </div>
  );
}
