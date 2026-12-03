import { CheckCircle2, GitBranch, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, MockPhaseBanner } from '@/components/ui';
import { useI18n } from '@/hooks';
import { validateGraphSegments } from '@/services/adminService';
import type { CampusPathEdgeDto, GraphValidationReport } from '@/types';

interface RoutesModuleProps {
  segments: CampusPathEdgeDto[];
  graphPublished: boolean;
  onToggleSegment: (segmentId: string) => void;
  onPublishAction: (publish: boolean) => GraphValidationReport;
}

export function RoutesModule({
  segments,
  graphPublished,
  onToggleSegment,
  onPublishAction,
}: RoutesModuleProps) {
  const { pickText } = useI18n();
  const report = validateGraphSegments(segments);

  return (
    <div className="space-y-4">
      <MockPhaseBanner
        tone="warning"
        title={pickText({
          en: 'CampusGraph & Route Segment Governance',
          ar: 'حوكمة شبكة المسارات والمقاطع (CampusGraph)',
        })}
        body={pickText({
          en: 'Validates node connectivity and edge weights before allowing publication. Disconnected graphs are automatically blocked from publication.',
          ar: 'يتحقق من اتصال العقد وأوزان المسافات قبل السماح بالنشر، ويمنع نشر أي شبكة غير متصلة.',
        })}
      />

      <Card accent={report.isValid ? 'brown' : 'banner-red'} padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {report.isValid ? (
              <CheckCircle2 className="h-5 w-5 text-[#2C6E49]" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-[#B43C35]" aria-hidden="true" />
            )}
            <h2 className="text-sm font-bold text-[#1E1915]">
              {pickText({
                en: 'Graph Connectivity & Publication Control',
                ar: 'فحص اتصال الشبكة والتحكم في النشر',
              })}
            </h2>
          </div>
          <Badge tone={graphPublished ? 'success' : 'gold'}>
            {graphPublished
              ? pickText({ en: 'Published (Prototype)', ar: 'منشور (نموذج)' })
              : pickText({ en: 'Unpublished', ar: 'غير منشور' })}
          </Badge>
        </div>

        <p className="text-xs text-[#5D5247]">
          {pickText({ en: 'Nodes', ar: 'العقد' })}: {report.nodeCount} ·{' '}
          {pickText({ en: 'Active Edges', ar: 'المقاطع النشطة' })}: {report.activeEdgeCount} ·{' '}
          {pickText({ en: 'Disconnected', ar: 'غير المتصلة' })}:{' '}
          {report.disconnectedNodeIds.length}
        </p>

        {!report.isValid && (
          <div className="rounded-xl bg-[#FBECEA] border border-[#EABEB9] p-3 text-xs text-[#962E28] space-y-1">
            {report.errors.map((err) => (
              <p key={err}>{err}</p>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="primary"
            disabled={!report.isValid}
            onClick={() => onPublishAction(true)}
          >
            {pickText({
              en: 'Validate & Publish Prototype Graph',
              ar: 'التحقق ونشر الشبكة التجريبية',
            })}
          </Button>
          {graphPublished && (
            <Button size="sm" variant="outline" onClick={() => onPublishAction(false)}>
              {pickText({ en: 'Unpublish', ar: 'إلغاء النشر' })}
            </Button>
          )}
        </div>
      </Card>

      <div className="space-y-2.5">
        {segments.map((seg) => (
          <Card key={seg.id} padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <GitBranch className="h-4 w-4 text-[#9B7847] mt-1 shrink-0" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[#1E1915] font-mono">
                  {seg.fromPointId} → {seg.toPointId}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{seg.segmentType}</Badge>
                  <Badge tone="gold">{seg.distanceMeters ?? 'N/A'} m</Badge>
                  <Badge tone={seg.isAvailable ? 'success' : 'danger'}>
                    {seg.isAvailable
                      ? pickText({ en: 'active', ar: 'نشط' })
                      : pickText({ en: 'closed', ar: 'مغلق' })}
                  </Badge>
                </div>
              </div>
            </div>
            <Button
              size="sm"
              variant={seg.isAvailable ? 'outline' : 'secondary'}
              onClick={() => onToggleSegment(seg.id)}
            >
              {seg.isAvailable
                ? pickText({ en: 'Close Segment', ar: 'إغلاق المقطع' })
                : pickText({ en: 'Reopen Segment', ar: 'إعادة فتح المقطع' })}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
