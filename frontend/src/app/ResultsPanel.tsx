import type { UseQueryResult } from '@tanstack/react-query';
import type { Plan, RouteId } from '../api/types';
import { CheckpointTable, RecommendationBanner, RouteCards, Warnings } from '../features/routes';
import { errorMessage } from './errors';

interface Props {
  query: UseQueryResult<Plan>;
  submitted: boolean;
  selectedId: RouteId | null;
  showCheckpoints?: boolean;
}

function Skeleton() {
  return (
    <div className="space-y-3 motion-safe:animate-pulse" aria-hidden="true">
      <div className="h-20 rounded-2xl bg-black/20" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-28 rounded-2xl bg-black/20" />
      ))}
    </div>
  );
}

export function ResultsPanel({ query, submitted, selectedId, showCheckpoints = true }: Props) {
  if (!submitted) {
    return (
      <p className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-4 text-center text-sm text-neutral-300 shadow-sm">
        Enter a trip to compare 3 routes by weather risk.
      </p>
    );
  }
  if (query.isError) {
    const { title, detail } = errorMessage(query.error);
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-500/30 bg-rose-950/50 p-3.5 text-sm backdrop-blur-sm"
      >
        <p className="font-semibold text-rose-200">{title}</p>
        <p className="mt-0.5 text-rose-300">{detail}</p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="mt-2.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
        >
          Retry
        </button>
      </div>
    );
  }
  if (!query.data) {
    return (
      <div aria-busy="true" aria-live="polite">
        <span className="sr-only">Planning routes…</span>
        <Skeleton />
      </div>
    );
  }
  const plan = query.data;
  const selected = selectedId ?? plan.recommendation.route_id;
  const route = plan.routes.find((r) => r.id === selected) ?? plan.routes[0];
  return (
    <div className="space-y-3" aria-live="polite">
      <RecommendationBanner plan={plan} />
      <Warnings warnings={plan.warnings} />
      <RouteCards plan={plan} selectedId={selected} />
      {showCheckpoints && route && (
        <section aria-labelledby="cp-title">
          <h3
            id="cp-title"
            className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-300"
          >
            Checkpoints · Route {route.id} · every {plan.assumptions.sample_interval_mi} mi
          </h3>
          <CheckpointTable route={route} />
        </section>
      )}
    </div>
  );
}
