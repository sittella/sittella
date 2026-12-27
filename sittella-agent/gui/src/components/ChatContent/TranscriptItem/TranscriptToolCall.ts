import { createContext } from "react";
import type { ToolCall } from "../../../services/sittella/types";

export const TranscriptToolCall = createContext<ToolCall | null>(null);
