"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Banknote,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  Receipt,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import { MetricCard } from "@/components/molecules/MetricCard";
import { Button } from "@/components/ui/button";
import { formatNaira, formatNairaCompact } from "@/lib/format";
import {
  useExportReport,
  useReportSummary,
  useReportTimeseries,
} from "@/lib/hooks/api/useAdmin";
import type { ReportDataset, ReportMetric } from "@/lib/api/services/admin";
import { useToast } from "@/hooks/useToast";

const PERIODS = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "12 months" },
];

const EXPORTS: { dataset: ReportDataset; name: string; description: string }[] = [
  {
    dataset: "transactions",
    name: "Transactions",
    description: "Every wallet movement: deposits, fees, investments, payouts",
  },
  {
    dataset: "withdrawals",
    name: "Withdrawals",
    description: "Payout requests with status, fees and destination bank",
  },
  {
    dataset: "investments",
    name: "Investments",
    description: "Commitments by investor, listing and company",
  },
  {
    dataset: "fees",
    name: "Fees",
    description: "Charges taken and whether they reached revenue",
  },
  {
    dataset: "funding-requests",
    name: "Funding requests",
    description: "Company raises submitted and how they were reviewed",
  },
  { dataset: "kyc", name: "KYC checks", description: "Every identity check run" },
  { dataset: "users", name: "Users", description: "Sign-ups with KYC progress" },
];

const SERIES = [
  { key: "deposits", label: "Deposits", color: "bg-sky-400" },
  { key: "committed", label: "Committed", color: "bg-brand-500" },
  { key: "disbursed", label: "Disbursed", color: "bg-emerald-500" },
] as const;

/** Money metrics arrive as fixed-2 strings. */
const money = (m: ReportMetric) => Number(m.value ?? 0);

/** MetricCard trend, or none when there's no prior period to compare with. */
const trendOf = (m: ReportMetric) =>
  m.trend === null ? undefined : { value: m.trend, label: "vs previous period" };

export default function ReportsPage() {
  const toast = useToast();
  const [days, setDays] = useState(30);

  // Fixed when the period changes, so the query key is stable between renders.
  const range = useMemo(() => {
    const to = new Date();
    to.setSeconds(0, 0);
    const from = new Date(to.getTime() - days * 86_400_000);
    return { from: from.toISOString(), to: to.toISOString() };
  }, [days]);

  const summary = useReportSummary(range);
  const series = useReportTimeseries(12);
  const exportReport = useExportReport();
  const [exporting, setExporting] = useState<ReportDataset | null>(null);

  const runExport = (dataset: ReportDataset) => {
    setExporting(dataset);
    exportReport.mutate(
      { dataset, ...range },
      {
        onSuccess: (filename) => toast.success("Export ready", filename),
        onError: (e) =>
          toast.error(
            "Export failed",
            (e as { message?: string })?.message ?? "Please try again.",
          ),
        onSettled: () => setExporting(null),
      },
    );
  };

  const m = summary.data?.metrics;
  const months = series.data ?? [];
  const peak = Math.max(
    1,
    ...months.flatMap((r) => [
      Number(r.deposits),
      Number(r.committed),
      Number(r.disbursed),
    ]),
  );
  const periodLabel = PERIODS.find((p) => p.days === days)?.label ?? "";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            System Reports
          </h1>
          <p className="text-sm text-neutral-500">
            Live platform figures for the last {periodLabel}, compared with the
            period before.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Report period">
          {PERIODS.map((p) => (
            <Button
              key={p.days}
              variant={p.days === days ? "default" : "outline"}
              className={
                p.days === days
                  ? "bg-neutral-900 text-white hover:bg-neutral-800"
                  : undefined
              }
              aria-pressed={p.days === days}
              onClick={() => setDays(p.days)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      {summary.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Couldn&apos;t load report figures:{" "}
          {(summary.error as { message?: string })?.message ?? "unknown error"}
        </div>
      ) : null}

      {/* Money in the selected period */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {!m ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-[120px] animate-pulse rounded-xl border border-neutral-200 bg-neutral-50"
            />
          ))
        ) : (
          <>
            <MetricCard
              title="Capital disbursed"
              value={money(m.capitalDisbursed)}
              formatter={formatNaira}
              trend={trendOf(m.capitalDisbursed)}
              icon={Banknote}
            />
            <MetricCard
              title="Capital committed"
              value={money(m.capitalCommitted)}
              formatter={formatNaira}
              trend={trendOf(m.capitalCommitted)}
              icon={TrendingUp}
              iconColor="bg-blue-50 text-blue-500"
            />
            <MetricCard
              title="Deposits received"
              value={money(m.depositsIn)}
              formatter={formatNaira}
              trend={trendOf(m.depositsIn)}
              icon={ArrowDownToLine}
              iconColor="bg-sky-50 text-sky-500"
            />
            <MetricCard
              title="Withdrawals paid"
              value={money(m.withdrawalsPaid)}
              formatter={formatNaira}
              trend={trendOf(m.withdrawalsPaid)}
              icon={ArrowUpFromLine}
              iconColor="bg-warning-50 text-warning-500"
            />
            <MetricCard
              title="Fees collected"
              value={money(m.feesCollected)}
              formatter={formatNaira}
              trend={trendOf(m.feesCollected)}
              icon={Receipt}
              iconColor="bg-success-50 text-success-500"
            />
            <MetricCard
              title="Avg. review time"
              value={Number(m.avgReviewDays.value ?? 0)}
              formatter={(v) =>
                m.avgReviewDays.value === null ? "No reviews" : `${v.toFixed(1)} days`
              }
              trend={trendOf(m.avgReviewDays)}
              icon={Clock}
              iconColor="bg-neutral-100 text-neutral-600"
            />
            <MetricCard
              title="Approval rate"
              value={Number(m.approvalRate.value ?? 0)}
              formatter={(v) =>
                m.approvalRate.value === null ? "No decisions" : `${v}%`
              }
              icon={CheckCircle2}
              iconColor="bg-success-50 text-success-500"
            />
            <MetricCard
              title="Refund rate"
              value={Number(m.refundRate.value ?? 0)}
              formatter={(v) =>
                m.refundRate.value === null ? "No investments" : `${v}%`
              }
              icon={RotateCcw}
              iconColor="bg-red-50 text-red-500"
            />
          </>
        )}
      </div>

      {summary.data ? (
        <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm text-neutral-600">
          <span>
            <strong className="text-neutral-900">{summary.data.standing.investors}</strong> investors
          </span>
          <span>
            <strong className="text-neutral-900">{summary.data.standing.companies}</strong> companies
          </span>
          <span>
            <strong className="text-neutral-900">{summary.data.standing.kycVerified}</strong> KYC verified
          </span>
          <span>
            <strong className="text-neutral-900">{summary.data.standing.kycPending}</strong> KYC pending
          </span>
          <span>
            <strong className="text-neutral-900">{summary.data.standing.activeListings}</strong> live listings
          </span>
          <span>
            <strong className="text-neutral-900">{summary.data.standing.pendingRequests}</strong> requests awaiting review
          </span>
          {Number(summary.data.feesAwaitingReconcile) > 0 ? (
            <span className="text-warning-600">
              <strong>{formatNaira(Number(summary.data.feesAwaitingReconcile))}</strong>{" "}
              in fees not yet collected from the bank
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Last 12 months */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-neutral-900">Last 12 months</h3>
            <div className="flex gap-4 text-xs text-neutral-500">
              {SERIES.map((s) => (
                <span key={s.key} className="flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-sm ${s.color}`} />
                  {s.label}
                </span>
              ))}
            </div>
          </div>
          <div className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 p-6">
            {series.isLoading ? (
              <div className="flex h-[260px] items-center justify-center text-neutral-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : months.every(
                (r) => !Number(r.deposits) && !Number(r.committed) && !Number(r.disbursed),
              ) ? (
              <div className="flex h-[260px] items-center justify-center text-sm text-neutral-500">
                No money has moved through the platform in the last 12 months.
              </div>
            ) : (
              <div className="flex h-[260px] items-end justify-between gap-2">
                {months.map((r) => {
                  const label = new Date(r.month).toLocaleDateString("en-NG", {
                    month: "short",
                    timeZone: "UTC",
                  });
                  return (
                    <div
                      key={r.month}
                      className="flex h-full flex-1 flex-col items-center gap-2"
                      title={`${label}: deposits ${formatNaira(Number(r.deposits))}, committed ${formatNaira(
                        Number(r.committed),
                      )}, disbursed ${formatNaira(Number(r.disbursed))}`}
                    >
                      <div className="flex w-full flex-1 items-end justify-center gap-[2px]">
                        {SERIES.map((s) => {
                          const v = Number(r[s.key]);
                          return (
                            <div
                              key={s.key}
                              className={`w-full max-w-[10px] rounded-t-sm ${s.color}`}
                              style={{ height: v > 0 ? `${Math.max(2, (v / peak) * 100)}%` : 0 }}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[10px] font-bold text-neutral-400">{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
            {months.length ? (
              <p className="mt-4 text-xs text-neutral-400">
                Tallest bar: {formatNairaCompact(peak)}. Hover a month for exact figures.
              </p>
            ) : null}
          </div>
        </div>

        {/* CSV exports */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-neutral-900">Exports</h3>
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <p className="border-b border-neutral-100 p-4 text-xs text-neutral-500">
              CSV files covering the last {periodLabel}. Open in Excel or Google Sheets.
            </p>
            <div className="divide-y divide-neutral-100">
              {EXPORTS.map((e) => (
                <button
                  key={e.dataset}
                  type="button"
                  onClick={() => runExport(e.dataset)}
                  disabled={exporting !== null}
                  className="group flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-neutral-50 disabled:cursor-wait"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100">
                      <FileText className="h-4 w-4 text-neutral-500" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-900 transition-colors group-hover:text-brand-500">
                        {e.name}
                      </p>
                      <p className="text-[10px] text-neutral-400">{e.description}</p>
                    </div>
                  </div>
                  {exporting === e.dataset ? (
                    <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
                  ) : (
                    <Download className="h-4 w-4 text-neutral-300 transition-colors group-hover:text-neutral-900" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
