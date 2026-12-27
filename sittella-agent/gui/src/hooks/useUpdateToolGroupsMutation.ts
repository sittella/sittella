import { toolsApi } from "../services/sittella";

export function useUpdateToolGroupsMutation() {
  const [mutationTrigger, mutationResult] =
    toolsApi.useUpdateToolGroupsMutation();

  return { mutationTrigger, mutationResult };
}
