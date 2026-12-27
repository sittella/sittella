import React from "react";
import type { ProviderBootstrapStatus } from "../../hooks/useProvidersQuery";
import type { SittellaConnectionIssue } from "../Config/configSlice";
import { StartupScreen } from "./StartupScreen";
import { startupCopy } from "./startupCopy";

type SplashScreenProps = {
  status: ProviderBootstrapStatus;
  issue?: SittellaConnectionIssue | null;
};

export const SplashScreen: React.FC<SplashScreenProps> = ({
  status,
  issue,
}) => (
  <StartupScreen
    {...startupCopy(
      status === "backend_offline" ? "backend_connecting" : status,
      issue,
    )}
    testId="startup-splash"
  />
);

SplashScreen.displayName = "SplashScreen";
