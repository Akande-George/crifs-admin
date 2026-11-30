/**
 * Round, filled status icons for the sonner toasts — the type shows only in
 * the icon; every toast is the same dark pill (see app/layout.tsx).
 */
const Dot = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="10" fill={color} />
    {children}
  </svg>
);

const stroke = {
  stroke: "#FFFFFF",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
};

export const toastIcons = {
  success: (
    <Dot color="#22C55E">
      <path d="M6 10.2l2.6 2.6L14 7.4" {...stroke} />
    </Dot>
  ),
  error: (
    <Dot color="#EF4444">
      <path d="M7 7l6 6M13 7l-6 6" {...stroke} />
    </Dot>
  ),
  warning: (
    <Dot color="#F59E0B">
      <path d="M10 5.5v5" {...stroke} />
      <circle cx="10" cy="13.8" r="1.2" fill="#FFFFFF" />
    </Dot>
  ),
  info: (
    <Dot color="#3B82F6">
      <circle cx="10" cy="6.3" r="1.2" fill="#FFFFFF" />
      <path d="M10 9.2v5" {...stroke} />
    </Dot>
  ),
};
