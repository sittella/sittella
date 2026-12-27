export type SittellaBackendConnectionStatus = "connecting" | "starting" | "installing" | "ready" | "failed";

export type SittellaConnectionIssue = {
    code: "workspace_required" | "workspace_busy" | "engine_start_failed";
    stage?: "engine_resolution" | "daemon_start" | "project_open" | "lsp_attach" | "health_check";
    holderPid?: number;
    holderHttpPort?: number;
};

export class WorkspaceRequiredError extends Error {
    constructor() {
        super("Open a workspace folder before starting Sittella.");
    }
}

export type SittellaBackendConfig = {
    backendReady: boolean;
    connectionStatus: SittellaBackendConnectionStatus;
    connectionIssue: SittellaConnectionIssue | null;
};

export function backendReadyForStatus(status: SittellaBackendConnectionStatus): boolean {
    return status === "ready";
}

export function backendConfigForStatus(status: SittellaBackendConnectionStatus, issue: SittellaConnectionIssue | null = null): SittellaBackendConfig {
    return {
        backendReady: backendReadyForStatus(status),
        connectionStatus: status,
        connectionIssue: status === "ready" ? null : issue,
    };
}

export function effectiveLspPortForStatus(port: number, status: SittellaBackendConnectionStatus): number {
    return backendReadyForStatus(status) && Number.isFinite(port) && port > 0 ? port : 0;
}


export function backendStatusLabel(status: SittellaBackendConnectionStatus): string {
    switch (status) {
        case "connecting":
            return "Connecting to Sittella";
        case "starting":
            return "Starting Sittella engine";
        case "installing":
            return "Installing Sittella engine";
        case "ready":
            return "Sittella engine ready";
        case "failed":
            return "Sittella engine failed";
    }
}

export function connectionIssueDescription(issue: SittellaConnectionIssue): string {
    if (issue.code === "workspace_required") { return "Open a workspace folder before starting Sittella."; }
    if (issue.code === "workspace_busy") { return "This workspace is already in use by another Sittella engine."; }
    switch (issue.stage) {
        case "engine_resolution": return "Sittella engine resolution failed.";
        case "daemon_start": return "Sittella daemon startup failed.";
        case "project_open": return "Sittella could not open the workspace.";
        case "lsp_attach": return "Sittella language service connection failed.";
        case "health_check": return "Sittella engine health check failed.";
        default: return "Sittella engine startup failed.";
    }
}
