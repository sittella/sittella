import type { Anchor } from "../../services/sittella/review";

export type ReviewNavigationRequest = {
  reviewId: string;
  anchor?: Anchor;
  candidateId?: string;
  path?: string;
  threadId?: string;
};

export function revealReview(request: ReviewNavigationRequest) {
  window.dispatchEvent(
    new CustomEvent<ReviewNavigationRequest>("sittella:review-reveal", {
      detail: request,
    }),
  );
}
