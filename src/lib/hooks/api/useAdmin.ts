"use client";
import type { InvestorCategory } from "@/lib/api/types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminApi,
  type CompanyListParams,
  type FeeKind,
  type FundingRequestListParams,
  type ListingListParams,
  type ReportDataset,
  type SetFundingCapBody,
  type UpdateFeeConfigBody,
  type UserListParams,
  type WithdrawalListParams,
} from "@/lib/api/services/admin";
import { useAuthStore } from "@/lib/auth/store";
import { qk } from "./queryKeys";

export function useAdminUsers(params: UserListParams = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.users.list(params),
    queryFn: () => adminApi.listUsers(params),
    enabled: !!token,
  });
}

export function useSetInvestorCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      category,
      notes,
    }: {
      id: string;
      category: InvestorCategory;
      notes?: string;
    }) => adminApi.setInvestorCategory(id, category, notes),
    onSuccess: (_r, { id }) => {
      void qc.invalidateQueries({ queryKey: qk.admin.users.detail(id) });
    },
  });
}

export function useAdminUser(id: string) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.users.detail(id),
    queryFn: () => adminApi.getUser(id),
    enabled: !!token && !!id,
  });
}

export function useAdminCompanies(params: CompanyListParams = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.companies.list(params),
    queryFn: () => adminApi.listCompanies(params),
    enabled: !!token,
  });
}

export function useAdminCompany(id: string) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.companies.detail(id),
    queryFn: () => adminApi.getCompany(id),
    enabled: !!token && !!id,
  });
}

export function useAdminWithdrawals(params: WithdrawalListParams = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.withdrawals.list(params),
    queryFn: () => adminApi.listWithdrawals(params),
    enabled: !!token,
  });
}

export function useAdminWithdrawal(id: string) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.withdrawals.detail(id),
    queryFn: () => adminApi.getWithdrawal(id),
    enabled: !!token && !!id,
  });
}

// ── KYC review mutations — invalidate the related lists so tables refresh ──

export function useApproveUserKyc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, notes }: { userId: string; notes: string }) =>
      adminApi.approveUserKyc(userId, notes),
    onSuccess: (_r, { userId }) => {
      void qc.invalidateQueries({ queryKey: qk.admin.users.detail(userId) });
      void qc.invalidateQueries({ queryKey: ["admin", "users", "list"] });
    },
  });
}

export function useRejectUserKyc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, notes }: { userId: string; notes: string }) =>
      adminApi.rejectUserKyc(userId, notes),
    onSuccess: (_r, { userId }) => {
      void qc.invalidateQueries({ queryKey: qk.admin.users.detail(userId) });
      void qc.invalidateQueries({ queryKey: ["admin", "users", "list"] });
    },
  });
}

export function useApproveCompanyKyc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, notes }: { companyId: string; notes: string }) =>
      adminApi.approveCompanyKyc(companyId, notes),
    onSuccess: (_r, { companyId }) => {
      void qc.invalidateQueries({
        queryKey: qk.admin.companies.detail(companyId),
      });
      void qc.invalidateQueries({ queryKey: qk.admin.companies.all });
    },
  });
}

export function useRejectCompanyKyc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, notes }: { companyId: string; notes: string }) =>
      adminApi.rejectCompanyKyc(companyId, notes),
    onSuccess: (_r, { companyId }) => {
      void qc.invalidateQueries({
        queryKey: qk.admin.companies.detail(companyId),
      });
      void qc.invalidateQueries({ queryKey: qk.admin.companies.all });
    },
  });
}

// ── Funding requests ───────────────────────────────────────────────────

export function useAdminFundingRequests(params: FundingRequestListParams = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.fundingRequests.list(params),
    queryFn: () => adminApi.listFundingRequests(params),
    enabled: !!token,
    // Poll while any AI analysis is in flight so the review queue updates
    // without a manual refresh.
    refetchInterval: (query) => {
      const rows = query.state.data?.data ?? [];
      const anyRunning = rows.some(
        (r) => r.aiStatus === "PENDING" || r.aiStatus === "RUNNING",
      );
      return anyRunning ? 10_000 : false;
    },
  });
}

export function useApproveFundingRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      notes,
      durationDays,
    }: {
      id: string;
      notes?: string;
      durationDays?: number;
    }) => adminApi.approveFundingRequest(id, notes, durationDays),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.admin.fundingRequests.all });
      void qc.invalidateQueries({ queryKey: qk.admin.listings.all });
    },
  });
}

export function useRejectFundingRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      adminApi.rejectFundingRequest(id, notes),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.admin.fundingRequests.all });
    },
  });
}

export function useRerunFundingAi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.rerunFundingAi(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.admin.fundingRequests.all });
    },
  });
}

// ── Listings ───────────────────────────────────────────────────────────

export function useAdminListings(params: ListingListParams = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.listings.list(params),
    queryFn: () => adminApi.listListings(params),
    enabled: !!token,
  });
}

export function useAdminListing(id: string) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.listings.detail(id),
    queryFn: () => adminApi.getListing(id),
    enabled: !!token && !!id,
  });
}

export function useAdminListingInvestments(id: string) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.listings.investments(id),
    queryFn: () => adminApi.listListingInvestments(id, { perPage: 100 }),
    enabled: !!token && !!id,
  });
}

function useListingMutation(
  fn: (id: string) => Promise<unknown>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fn(id),
    onSuccess: (_r, id) => {
      void qc.invalidateQueries({ queryKey: qk.admin.listings.all });
      void qc.invalidateQueries({ queryKey: qk.admin.listings.detail(id) });
    },
  });
}

export function useUpdateListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: {
      id: string;
      durationDays?: number;
      closeAt?: string;
      category?: string;
    }) => adminApi.updateListing(id, payload),
    onSuccess: (_r, { id }) => {
      void qc.invalidateQueries({ queryKey: qk.admin.listings.all });
      void qc.invalidateQueries({ queryKey: qk.admin.listings.detail(id) });
    },
  });
}

export const usePublishListing = () =>
  useListingMutation(adminApi.publishListing);
export const useCloseListing = () => useListingMutation(adminApi.closeListing);
export const useCancelListing = () => useListingMutation(adminApi.cancelListing);

// ── P5: audit / analytics / documents / broadcasts / voting ────────────────

export function useAudit(params: { page?: number; perPage?: number } = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "audit", params],
    queryFn: () => adminApi.listAudit(params),
    enabled: !!token,
  });
}

export function useReportSummary(params: { from: string; to: string }) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "reports", "summary", params],
    queryFn: () => adminApi.reportSummary(params),
    enabled: !!token,
  });
}

export function useReportTimeseries(months = 12) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "reports", "timeseries", months],
    queryFn: () => adminApi.reportTimeseries(months),
    enabled: !!token,
  });
}

/** Fetches a CSV export and hands it to the browser as a download. */
export function useExportReport() {
  return useMutation({
    mutationFn: async (input: {
      dataset: ReportDataset;
      from: string;
      to: string;
    }) => {
      const { blob, filename } = await adminApi.exportReport(input.dataset, {
        from: input.from,
        to: input.to,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1_000);
      return filename;
    },
  });
}

export function useAnalytics() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () => adminApi.analytics(),
    enabled: !!token,
  });
}

export function useAdminDocuments(
  params: { page?: number; perPage?: number; kind?: string } = {},
) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "documents", params],
    queryFn: () => adminApi.listDocuments(params),
    enabled: !!token,
  });
}

export function useBroadcasts(params: { page?: number; perPage?: number } = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "broadcasts", params],
    queryFn: () => adminApi.listBroadcasts(params),
    enabled: !!token,
  });
}

export function useSendBroadcast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof adminApi.sendBroadcast>[0]) =>
      adminApi.sendBroadcast(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "broadcasts"] });
    },
  });
}

export function useAdminVoting(params: { page?: number; perPage?: number } = {}) {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["admin", "voting", params],
    queryFn: () => adminApi.listVoting(params),
    enabled: !!token,
  });
}

export function useCreateVotingRound() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof adminApi.createVotingRound>[0]) =>
      adminApi.createVotingRound(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "voting"] });
    },
  });
}

export function useCloseVotingRound() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.closeVotingRound(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "voting"] });
    },
  });
}

// ── Platform fees ──────────────────────────────────────────────────────

export function useFeeConfigs() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: qk.admin.fees.config(),
    queryFn: () => adminApi.listFeeConfigs(),
    enabled: !!token,
  });
}

export function useUpdateFeeConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, body }: { kind: FeeKind; body: UpdateFeeConfigBody }) =>
      adminApi.updateFeeConfig(kind, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.admin.fees.config() });
    },
  });
}

// ── Company funding cap ────────────────────────────────────────────────

export function useSetCompanyFundingCap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      body,
    }: {
      companyId: string;
      body: SetFundingCapBody;
    }) => adminApi.setCompanyFundingCap(companyId, body),
    onSuccess: (_r, { companyId }) => {
      void qc.invalidateQueries({
        queryKey: qk.admin.companies.detail(companyId),
      });
      void qc.invalidateQueries({ queryKey: qk.admin.companies.all });
    },
  });
}
