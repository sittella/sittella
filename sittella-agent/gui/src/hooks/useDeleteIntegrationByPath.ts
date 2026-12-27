import { integrationsApi } from "../services/sittella/integrations";

export const useDeleteIntegrationByPath = () => {
  const [deleteIntegrationTrigger] =
    integrationsApi.useLazyDeleteIntegrationQuery();

  return { deleteIntegrationTrigger };
};
