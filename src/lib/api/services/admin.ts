import { apiClient } from "../client";
import type {
  ApiResponse,
  CompanyDetail,
  CompanyListItem,
  KycStatus,
  PaginatedResponse,
  Role,
  UserDetail,
  InvestorCategory,
  UserListItem,
  WithdrawalListItem,
  WithdrawalStatus,
} from "../types";

export interface UserListParams {
  page?: number;
  perPage?: number;
  role?: Role;
  kycStatus?: KycStatus;
  q?: string;
}

export interface CompanyListParams {
  page?: number;
  perPage?: number;
  kycStatus?: KycStatus;
  q?: string;
}

export interface WithdrawalListParams {
  page?: number;
  perPage?: number;
  status?: WithdrawalStatus;
  userId?: string;
}

export const adminApi = {
  // ── Users ─────────────────────────────────────────────────────────────
  async listUsers(params: UserListParams = {}) {
    const { data } = await apiClient.get<PaginatedResponse<UserListItem>>(
      "/admin/users",
      { params },
    );
    return data;
  },
  async getUser(id: string): Promise<UserDetail> {
    const { data } = await apiClient.get<ApiResponse<UserDetail>>(
      `/admin/users/${id}`,
    );
    return data.data;
  },

  async setInvestorCategory(
    id: string,
    category: InvestorCategory,
    notes?: string,
  ) {
    const { data } = await apiClient.patch<ApiResponse<unknown>>(
      `/admin/users/${id}/investor-category`,
      { category, notes },
    );
    return data.data;
  },

  // ── Companies ────────────────────────────────────────────────────────
  async listCompanies(params: CompanyListParams = {}) {
    const { data } = await apiClient.get<PaginatedResponse<CompanyListItem>>(
      "/admin/companies",
      { params },
    );
    return data;
  },
  async getCompany(id: string): Promise<CompanyDetail> {
    const { data } = await apiClient.get<ApiResponse<CompanyDetail>>(
      `/admin/companies/${id}`,
    );
    return data.data;
  },

  // ── Withdrawals ──────────────────────────────────────────────────────
  async listWithdrawals(params: WithdrawalListParams = {}) {
    const { data } = await apiClient.get<PaginatedResponse<WithdrawalListItem>>(
      "/admin/withdrawals",
      { params },
    );
    return data;
  },
  async getWithdrawal(id: string) {
    const { data } = await apiClient.get<ApiResponse<WithdrawalListItem>>(
      `/admin/withdrawals/${id}`,
    );
    return data.data;
  },

  // ── KYC review mutations (uses existing /admin/kyc/* endpoints) ──────
  async approveUserKyc(userId: string, notes: string) {
    const { data } = await apiClient.post<ApiResponse<{ id: string; kycStatus: KycStatus }>>(
      `/admin/kyc/users/${userId}/approve`,
      { notes },
    );
    return data.data;
  },
  async rejectUserKyc(userId: string, notes: string) {
    const { data } = await apiClient.post<ApiResponse<{ id: string; kycStatus: KycStatus }>>(
      `/admin/kyc/users/${userId}/reject`,
      { notes },
    );
    return data.data;
  },
  async approveCompanyKyc(companyId: string, notes: string) {
    const { data } = await apiClient.post<ApiResponse<{ id: string; kycStatus: KycStatus }>>(
      `/admin/kyc/companies/${companyId}/approve`,
      { notes },
    );
    return data.data;
  },
  async rejectCompanyKyc(companyId: string, notes: string) {
    const { data } = await apiClient.post<ApiResponse<{ id: string; kycStatus: KycStatus }>>(
      `/admin/kyc/companies/${companyId}/reject`,
      { notes },
    );
    return data.data;
  },

  // ── Funding requests ──────────────────────────────────────────────────
  async listFundingRequests(params: FundingRequestListParams = {}) {
    const { data } = await apiClient.get<
      PaginatedResponse<AdminFundingRequest>
    >("/admin/funding-requests", { params });
    return data;
  },
  async approveFundingRequest(
    id: string,
    reviewNotes?: string,
    durationDays?: number,
  ) {
    const { data } = await apiClient.post<
      ApiResponse<{ request: AdminFundingRequest; listing: AdminListing }>
    >(`/admin/funding-requests/${id}/approve`, { reviewNotes, durationDays });
    return data.data;
  },
  async rejectFundingRequest(id: string, reviewNotes?: string) {
    const { data } = await apiClient.post<ApiResponse<AdminFundingRequest>>(
      `/admin/funding-requests/${id}/reject`,
      { reviewNotes },
    );
    return data.data;
  },

  // ── Platform fees ─────────────────────────────────────────────────────
  async listFeeConfigs(): Promise<FeeConfig[]> {
    const { data } = await apiClient.get<ApiResponse<FeeConfig[]>>(
      "/admin/fees/config",
    );
    return data.data;
  },
  async updateFeeConfig(kind: FeeKind, body: UpdateFeeConfigBody) {
    const { data } = await apiClient.patch<ApiResponse<FeeConfig>>(
      `/admin/fees/config/${kind}`,
      body,
    );
    return data.data;
  },

  // ── Company funding cap ───────────────────────────────────────────────
  async setCompanyFundingCap(companyId: string, body: SetFundingCapBody) {
    const { data } = await apiClient.patch<
      ApiResponse<
        Pick<
          CompanyDetail,
          | "id"
          | "fundingCap"
          | "valuationAmount"
          | "fundingCapNotes"
          | "fundingCapSetById"
          | "fundingCapSetAt"
        >
      >
    >(`/admin/companies/${companyId}/funding-cap`, body);
    return data.data;
  },
  async rerunFundingAi(id: string) {
    const { data } = await apiClient.post<
      ApiResponse<{ queued: boolean; id: string }>
    >(`/admin/funding-requests/${id}/rerun-ai`, {});
    return data.data;
  },

  // ── Listings ──────────────────────────────────────────────────────────
  async listListings(params: ListingListParams = {}) {
    const { data } = await apiClient.get<PaginatedResponse<AdminListing>>(
      "/admin/listings",
      { params },
    );
    return data;
  },
  async getListing(id: string): Promise<AdminListing> {
    const { data } = await apiClient.get<ApiResponse<AdminListing>>(
      `/admin/listings/${id}`,
    );
    return data.data;
  },
  async listListingInvestments(id: string, params: { page?: number; perPage?: number } = {}) {
    const { data } = await apiClient.get<
      PaginatedResponse<AdminInvestment>
    >(`/admin/listings/${id}/investments`, { params });
    return data;
  },
  async updateListing(
    id: string,
    payload: { durationDays?: number; closeAt?: string; category?: string },
  ) {
    const { data } = await apiClient.patch<ApiResponse<AdminListing>>(
      `/admin/listings/${id}`,
      payload,
    );
    return data.data;
  },
  async publishListing(id: string) {
    const { data } = await apiClient.post<ApiResponse<AdminListing>>(
      `/admin/listings/${id}/publish`,
      {},
    );
    return data.data;
  },
  async closeListing(id: string) {
    const { data } = await apiClient.post<ApiResponse<AdminListing>>(
      `/admin/listings/${id}/close`,
      {},
    );
    return data.data;
  },
  async cancelListing(id: string) {
    const { data } = await apiClient.delete<ApiResponse<AdminListing>>(
      `/admin/listings/${id}`,
    );
    return data.data;
  },

  // ── audit / analytics / documents / broadcasts / voting ────────────────
  async listAudit(params: { page?: number; perPage?: number } = {}) {
    const { data } = await apiClient.get<PaginatedResponse<AuditLogRow>>(
      "/admin/audit",
      { params },
    );
    return data;
  },
  async reportSummary(params: { from: string; to: string }): Promise<ReportSummary> {
    const { data } = await apiClient.get<ApiResponse<ReportSummary>>(
      "/admin/reports",
      { params },
    );
    return data.data;
  },
  async reportTimeseries(months = 12): Promise<ReportMonth[]> {
    const { data } = await apiClient.get<ApiResponse<ReportMonth[]>>(
      "/admin/reports/timeseries",
      { params: { months } },
    );
    return data.data;
  },
  /** Downloads a CSV export; resolves with the file for the browser to save. */
  async exportReport(
    dataset: ReportDataset,
    params: { from: string; to: string },
  ): Promise<{ blob: Blob; filename: string }> {
    const res = await apiClient.get<Blob>(`/admin/reports/export/${dataset}`, {
      params,
      responseType: "blob",
      timeout: 120_000,
    });
    const disposition = String(res.headers["content-disposition"] ?? "");
    const filename =
      /filename="?([^";]+)"?/.exec(disposition)?.[1] ?? `${dataset}.csv`;
    return { blob: res.data, filename };
  },
  async analytics(): Promise<AnalyticsSummary> {
    const { data } = await apiClient.get<ApiResponse<AnalyticsSummary>>(
      "/admin/analytics",
    );
    return data.data;
  },
  async listDocuments(
    params: { page?: number; perPage?: number; kind?: string } = {},
  ) {
    const { data } = await apiClient.get<PaginatedResponse<AdminDocumentRow>>(
      "/admin/documents",
      { params },
    );
    return data;
  },
  async listBroadcasts(params: { page?: number; perPage?: number } = {}) {
    const { data } = await apiClient.get<PaginatedResponse<BroadcastRow>>(
      "/admin/broadcasts",
      { params },
    );
    return data;
  },
  async sendBroadcast(payload: {
    title: string;
    body: string;
    role?: Role;
  }): Promise<BroadcastRow> {
    const { data } = await apiClient.post<ApiResponse<BroadcastRow>>(
      "/admin/broadcasts",
      payload,
    );
    return data.data;
  },
  async listVoting(params: { page?: number; perPage?: number } = {}) {
    const { data } = await apiClient.get<PaginatedResponse<AdminVotingRow>>(
      "/admin/voting",
      { params },
    );
    return data;
  },
  async createVotingRound(payload: {
    listingId: string;
    title: string;
    description: string;
    closesAt?: string;
  }): Promise<AdminVotingRow> {
    const { data } = await apiClient.post<ApiResponse<AdminVotingRow>>(
      "/admin/voting",
      payload,
    );
    return data.data;
  },
  async closeVotingRound(id: string): Promise<AdminVotingRow> {
    const { data } = await apiClient.post<ApiResponse<AdminVotingRow>>(
      `/admin/voting/${id}/close`,
      {},
    );
    return data.data;
  },
};

// ── Platform fee types ───────────────────────────────────────────────────

export type FeeKind = "DEPOSIT" | "WITHDRAWAL";

// Decimal fields arrive as strings from the API.
export interface FeeConfig {
  kind: FeeKind;
  enabled: boolean;
  percentBps: number; // basis points: 150 = 1.5%
  flatAmount: string;
  minFee: string;
  maxFee: string | null;
}

export interface UpdateFeeConfigBody {
  enabled?: boolean;
  percentBps?: number;
  flatAmount?: number;
  minFee?: number;
  maxFee?: number | null;
}

export interface SetFundingCapBody {
  fundingCap?: number | null;
  valuationAmount?: number | null;
  notes?: string;
}

// ── Funding-request + listing types ──────────────────────────────────────

export type FundingRequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type AiAnalysisStatus = "PENDING" | "RUNNING" | "COMPLETE" | "FAILED";

export interface FundingRequestListParams {
  page?: number;
  perPage?: number;
  status?: FundingRequestStatus;
}

export interface AdminFundingRequest {
  id: string;
  title: string;
  description: string;
  targetAmount: string;
  minInvestment: string;
  unitPrice: string;
  /** Campaign length the company asked for, in days. */
  durationDays: number;
  status: FundingRequestStatus;
  reviewNotes: string | null;
  reviewedAt: string | null;
  linkedListingId: string | null;
  aiStatus: AiAnalysisStatus;
  aiReportId: string | null;
  aiAnalysis: string | null;
  aiError: string | null;
  createdAt: string;
  company: { id: string; name: string; kycStatus: KycStatus };
}

export type ListingStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "CANCELLED";

export interface ListingListParams {
  page?: number;
  perPage?: number;
  status?: ListingStatus;
  companyId?: string;
  q?: string;
}

export interface AdminListing {
  id: string;
  title: string;
  description: string;
  status: ListingStatus;
  targetAmount: string;
  minInvestment: string;
  unitPrice: string;
  raisedAmount: string;
  coverImageKey: string | null;
  openAt: string | null;
  closeAt: string | null;
  /** Campaign length; on publish a null closeAt becomes now + this. */
  durationDays: number | null;
  /** Marketplace category key (LISTING_CATEGORIES). */
  category: string;
  publishedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  company: { id: string; name: string; kycStatus: KycStatus };
  _count?: { investments: number };
}

// ── P5: audit / analytics / documents / broadcasts ───────────────────────

export interface AuditLogRow {
  id: string;
  adminId: string;
  adminEmail: string | null;
  action: string;
  method: string;
  path: string;
  statusCode: number;
  metadata: unknown;
  createdAt: string;
}

export interface AnalyticsSummary {
  totals: {
    investors: number;
    companies: number;
    verifiedCompanies: number;
    publishedListings: number;
    closedListings: number;
    pendingWithdrawals: number;
  };
  money: {
    committedAmount: string;
    committedCount: number;
    settledAmount: string;
    settledCount: number;
    completedWithdrawalsAmount: string;
    completedWithdrawalsCount: number;
  };
  listingsByStatus: { status: string; count: number }[];
  investmentsByStatus: { status: string; count: number; amount: string }[];
}

export interface AdminDocumentRow {
  id: string;
  kind: string;
  filename: string;
  size: number;
  mimeType: string;
  key: string;
  createdAt: string;
  company: { id: string; name: string };
}

export interface BroadcastRow {
  id: string;
  title: string;
  body: string;
  role: Role | null;
  recipientCount: number;
  createdAt: string;
}

export interface AdminVotingRow {
  id: string;
  title: string;
  description: string;
  status: "OPEN" | "CLOSED";
  closesAt: string | null;
  createdAt: string;
  listing: { id: string; title: string };
  _count?: { votes: number };
  tally?: { YES: number; NO: number; ABSTAIN: number; total: number };
}

export type InvestmentStatus =
  | "COMMITTED"
  | "SETTLED"
  | "REFUNDED"
  | "CANCELLED";

export interface AdminInvestment {
  id: string;
  status: InvestmentStatus;
  amount: string;
  unitsAllotted: string;
  committedAt: string;
  user: { id: string; name: string; email: string; kycStatus: KycStatus };
}

// ── Reports ─────────────────────────────────────────────────────────────

export interface ReportMetric {
  /** Money as a fixed-2 string; days/percentages as numbers; null = no data. */
  value: string | number | null;
  /** % change vs the previous equal-length window; null = nothing to compare. */
  trend: number | null;
  label: string;
}

export interface ReportSummary {
  window: { from: string; to: string; comparedTo: { from: string; to: string } };
  metrics: {
    capitalDisbursed: ReportMetric;
    capitalCommitted: ReportMetric;
    depositsIn: ReportMetric;
    withdrawalsPaid: ReportMetric;
    feesCollected: ReportMetric;
    avgReviewDays: ReportMetric;
    refundRate: ReportMetric;
    approvalRate: ReportMetric;
  };
  standing: {
    investors: number;
    companies: number;
    kycVerified: number;
    kycPending: number;
    activeListings: number;
    pendingRequests: number;
  };
  feesAwaitingReconcile: string;
}

export interface ReportMonth {
  month: string;
  disbursed: string;
  committed: string;
  deposits: string;
}

export type ReportDataset =
  | "transactions"
  | "investments"
  | "withdrawals"
  | "fees"
  | "funding-requests"
  | "kyc"
  | "users";

/** Campaign lengths offered (days). SEC Crowdfunding Rules r.26(a): max 60. */
export const FUNDING_DURATION_OPTIONS = [14, 30, 45, 60] as const;

/** Marketplace categories — keep in sync with crifs-api listing-categories.ts. */
export const LISTING_CATEGORIES = [
  { key: "agribusiness", label: "Agribusiness" },
  { key: "fintech", label: "Fintech" },
  { key: "healthcare", label: "Healthcare" },
  { key: "education", label: "Education" },
  { key: "energy", label: "Energy & utilities" },
  { key: "technology", label: "Technology" },
  { key: "real_estate", label: "Real estate" },
  { key: "commerce", label: "Commerce & retail" },
  { key: "logistics", label: "Logistics & travel" },
  { key: "hospitality", label: "Hospitality & leisure" },
  { key: "other", label: "Other" },
] as const;
