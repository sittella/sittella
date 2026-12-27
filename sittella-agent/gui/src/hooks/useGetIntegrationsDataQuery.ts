import { useIntegrationCatalog } from "../services/sittella/integrations";

export const useGetIntegrationsQuery = () => {
  const integrations = useIntegrationCatalog();
  return { integrations };
};
