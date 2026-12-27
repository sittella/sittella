import { modelsApi, useGetModelsQuery } from "../services/sittella";

import type { GetModelArgs, GetModelDefaultsArgs } from "../services/sittella";

export function useGetModelsByProviderNameQuery({
  providerName,
}: {
  providerName: string;
}) {
  return useGetModelsQuery({ providerName });
}

export function useGetModelConfiguration(args: GetModelArgs) {
  return modelsApi.useGetModelQuery(args, { skip: !args.modelName });
}

export function useGetModelDefaults(args: GetModelDefaultsArgs) {
  return modelsApi.useGetModelDefaultsQuery(args, { skip: !args.providerName });
}

export function useGetLazyModelConfiguration() {
  const [mutationTrigger] = modelsApi.useLazyGetModelQuery();
  return mutationTrigger;
}

export function useUpdateModelMutation() {
  const [mutationTrigger] = modelsApi.useUpdateModelMutation();
  return mutationTrigger;
}

export function useDeleteModelMutation() {
  const [mutationTrigger] = modelsApi.useDeleteModelMutation();
  return mutationTrigger;
}
