import { Building2, FileClock, GitBranch, Layers, MapPin, QrCode, Users } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useI18n } from '@/hooks';
import type { AdminModuleKey, AdminWorkspaceState } from '@/types';

interface OverviewModuleProps {
  workspace: AdminWorkspaceState;
  onNavigateModule: (module: AdminModuleKey) => void;
}

export function OverviewModule({ workspace, onNavigateModule }: OverviewModuleProps) {
  const { language, t, pickText } = useI18n();
  const activeCheckpoints = workspace.checkpoints.filter((c) => c.isActive).length;
  const verifiedBuildings = workspace.buildings.filter(
    (b) => b.coordinates.status === 'verified',
  ).length;

  const summaryCards: Array<{
    key: AdminModuleKey;
    label: string;
    value: string | number;
    icon: typeof Building2;
    note: string;
  }> = [
    {
      key: 'buildings',
      label: t.admin.modules.buildings,
      value: workspace.buildings.length,
      icon: Building2,
      note: pickText({
        en: `${verifiedBuildings} / ${workspace.buildings.length} geo-verified`,
        ar: `${verifiedBuildings} / ${workspace.buildings.length} موثق جغرافياً`,
      }),
    },
    {
      key: 'floors',
      label: t.admin.modules.floors,
      value: workspace.floors.length,
      icon: Layers,
      note: pickText({
        en: 'Ground, First & Second per building',
        ar: 'الأرضي والأول والثاني لكل مبنى',
      }),
    },
    {
      key: 'pois',
      label: t.admin.modules.pois,
      value: workspace.pois.length,
      icon: MapPin,
      note: pickText({ en: 'Directory records', ar: 'سجلات المرافق' }),
    },
    {
      key: 'qr',
      label: t.admin.modules.qr,
      value: `${activeCheckpoints} / ${workspace.checkpoints.length}`,
      icon: QrCode,
      note: pickText({ en: 'Active checkpoints', ar: 'نقاط التحقق النشطة' }),
    },
    {
      key: 'routes',
      label: t.admin.modules.routes,
      value: workspace.segments.filter((s) => s.isAvailable).length,
      icon: GitBranch,
      note: workspace.graphPublished
        ? pickText({ en: 'Published (Prototype)', ar: 'منشور (نموذج)' })
        : pickText({ en: 'Unpublished Draft', ar: 'مسودة غير منشورة' }),
    },
    {
      key: 'users',
      label: t.admin.modules.users,
      value: workspace.users.length,
      icon: Users,
      note: pickText({ en: 'Mock directory accounts', ar: 'حسابات الدليل التجريبي' }),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.key} padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF7F2] text-[#CC783E]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-bold text-[#5D5247]">{item.label}</span>
                </div>
                <Button size="sm" variant="ghost" onClick={() => onNavigateModule(item.key)}>
                  {pickText({ en: 'Open', ar: 'فتح' })}
                </Button>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#3B2516]">{item.value}</p>
                <p className="text-xs text-[#6D6258]">{item.note}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <Card accent="brown" padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1E1915]">
            {pickText({ en: 'Integration & Data Status', ar: 'حالة التكامل والبيانات' })}
          </h2>
          <Badge tone={appEnv.isBackendConfigured ? 'success' : 'gold'}>
            {appEnv.isBackendConfigured
              ? pickText({ en: 'API Configured', ar: 'واجهة API مفعلة' })
              : pickText({ en: 'Isolated Mock Mode', ar: 'وضع المحاكاة المعزول' })}
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#5D5247]">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3">
            <p className="font-bold text-[#1E1915]">
              {pickText({ en: 'Map Data Version', ar: 'إصدار بيانات الخريطة' })}
            </p>
            <p>{workspace.mapDataVersion}</p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3">
            <p className="font-bold text-[#1E1915]">
              {pickText({ en: 'Recent Audit Events', ar: 'أحداث التدقيق الأخيرة' })}
            </p>
            <p>
              {workspace.auditLogs.length}{' '}
              {pickText({ en: 'recorded changes', ar: 'تعديلات مسجلة' })}
            </p>
          </div>
        </div>
      </Card>

      <Card padding="md" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1E1915] flex items-center gap-2">
            <FileClock className="h-4 w-4 text-[#9B7847]" aria-hidden="true" />
            {pickText({ en: 'Latest Audit Trail', ar: 'أحدث سجلات التدقيق' })}
          </h2>
          <Button size="sm" variant="outline" onClick={() => onNavigateModule('audit')}>
            {t.admin.modules.audit}
          </Button>
        </div>
        {workspace.auditLogs.slice(0, 3).map((entry) => (
          <div
            key={entry.id}
            className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-2 text-xs space-y-0.5"
          >
            <p className="font-mono font-bold text-[#3B2516]">{entry.action}</p>
            <p className="text-[#5D5247]">
              {language === 'ar' ? entry.summaryAr : entry.summaryEn}
            </p>
          </div>
        ))}
      </Card>
    </div>
  );
}
