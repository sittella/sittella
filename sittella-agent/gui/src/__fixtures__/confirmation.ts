import { ToolConfirmationPauseReason } from "../services/sittella";

export const CONFIRMATIONAL_PAUSE_REASONS_WITH_PATH: ToolConfirmationPauseReason[] =
  [
    {
      command: "SELECT *",
      rule: "*",
      type: "confirmation",
      tool_name: "postgres",
      tool_call_id: "1",
      integr_config_path:
        "\\\\?\\d:\\work\\sittella-projects\\sittella-lsp\\.sittella\\integrations\\postgres.yaml",
    },
  ];
export const CONFIRMATIONAL_PAUSE_REASONS: ToolConfirmationPauseReason[] = [
  {
    command: "patch",
    rule: "default",
    type: "confirmation",
    tool_name: "patch",
    tool_call_id: "1",
    integr_config_path: null,
  },
];

export const DENIAL_PAUSE_REASONS_WITH_PATH: ToolConfirmationPauseReason[] = [
  {
    command: "SELECT *",
    rule: "*",
    type: "denial",
    tool_name: "postgres",
    tool_call_id: "1",
    integr_config_path:
      "\\\\?\\d:\\work\\sittella-projects\\sittella-lsp\\.sittella\\integrations\\postgres.yaml",
  },
];

export const MIXED_PAUSE_REASONS: ToolConfirmationPauseReason[] = [
  {
    command: "SELECT *",
    rule: "*",
    type: "denial",
    tool_name: "postgres",
    tool_call_id: "1",
    integr_config_path:
      "\\\\?\\d:\\work\\sittella-projects\\sittella-lsp\\.sittella\\integrations\\postgres.yaml",
  },
  {
    command: "DROP *",
    rule: "*",
    type: "confirmation",
    tool_name: "postgres",
    tool_call_id: "1",
    integr_config_path:
      "\\\\?\\d:\\work\\sittella-projects\\sittella-lsp\\.sittella\\integrations\\postgres.yaml",
  },
];
