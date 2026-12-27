import { useGetReviewDeliveriesQuery } from "../../../services/sittella/review";

export function usePendingDeliveries(
  reviewId: string,
  enabled: boolean,
): ReadonlySet<string> {
  const { data } = useGetReviewDeliveriesQuery(
    { reviewId },
    { skip: !enabled },
  );
  return new Set(
    (data ?? []).filter((d) => !d.delivered).map((d) => d.contribution_id),
  );
}
