export const moduleNames = [
  "dashboard",
  "clients",
  "work-logs",
  "billing-periods",
  "invoices",
  "settings",
] as const;

export type ModuleName = (typeof moduleNames)[number];
