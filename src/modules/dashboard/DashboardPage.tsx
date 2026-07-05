import { createDashboardSummary, formatMoney } from "./domain";
import { demoBillingPeriods, demoInvoices, demoWorkLogs } from "./demoData";

const summary = createDashboardSummary({
  workLogs: demoWorkLogs,
  billingPeriods: demoBillingPeriods,
  invoices: demoInvoices,
});

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <section aria-labelledby="dashboard-title" className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <p className="text-sm font-medium text-neutral-500">Local-first billing MVP</p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--card-foreground)]" id="dashboard-title">
              Billing dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
              Demo data exercises the same domain summary services that will sit behind local repositories later.
            </p>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
            Local data only
          </span>
        </div>
      </section>

      <section aria-label="Billing summary" className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          label="Outstanding work"
          value={formatMoney(summary.outstandingWork.subtotal)}
          detail={`${summary.outstandingWork.billableLogCount} logs · ${summary.outstandingWork.billableHours}h`}
        />
        <SummaryCard
          label="Unpaid invoices"
          value={formatMoney(summary.unpaidInvoices.total)}
          detail={`${summary.unpaidInvoices.invoiceCount} drafts or sent invoices`}
        />
        <SummaryCard
          label="Active periods"
          value={String(summary.periodsByStatus.filter((item) => item.status !== "paid").reduce((total, item) => total + item.count, 0))}
          detail="Draft, generated, and sent periods"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <section aria-labelledby="period-status-title" className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
          <h2 className="text-base font-semibold" id="period-status-title">Period status</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {summary.periodsByStatus.map((item) => (
              <div className="rounded-xl bg-neutral-50 p-4" key={item.status}>
                <dt className="text-sm capitalize text-neutral-500">{item.status}</dt>
                <dd className="mt-1 text-2xl font-semibold">{item.count}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="activity-title" className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
          <h2 className="text-base font-semibold" id="activity-title">Recent activity</h2>
          <ol className="mt-4 space-y-3">
            {summary.recentActivity.map((item) => (
              <li className="rounded-xl border border-neutral-100 p-3" key={item.id}>
                <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                <p className="mt-1 text-sm text-neutral-600">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

interface SummaryCardProps {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

function SummaryCard({ label, value, detail }: SummaryCardProps) {
  return (
    <article className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
      <p className="text-sm font-medium text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">{value}</p>
      <p className="mt-1 text-sm text-neutral-600">{detail}</p>
    </article>
  );
}
