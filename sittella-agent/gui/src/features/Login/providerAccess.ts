import type { ProviderListItem } from "../../services/sittella";

export function hasAnyUsableActiveProvider({
  providers,
}: {
  providers: ProviderListItem[];
}): boolean {
  return providers.some((provider) => provider.status === "active");
}
