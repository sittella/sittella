import type {
  DesignElementSelection as ParentSelection,
  DesignSurfaceInboundMessage as ParentInbound,
  DesignSurfaceOutboundMessage as ParentOutbound,
} from "../../gui/src/features/Design/surfaceContract";
import type {
  DesignElementSelection as RuntimeSelection,
  DesignSurfaceInboundMessage as RuntimeInbound,
  DesignSurfaceOutboundMessage as RuntimeOutbound,
} from "../src/runtime";
import { parseDesignSurfaceMessage } from "../../gui/src/features/Design/surfaceContract";
import { describe, expect, it } from "vitest";

type Equal<Left, Right> =
  (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right
    ? 1
    : 2
    ? (<Value>() => Value extends Right ? 1 : 2) extends <Value>() => Value extends Left
      ? 1
      : 2
      ? true
      : false
    : false;

const selectionMatches: Equal<ParentSelection, RuntimeSelection> = true;
const inboundMatches: Equal<ParentInbound, RuntimeInbound> = true;
const outboundMatches: Equal<ParentOutbound, RuntimeOutbound> = true;
type ChildToParentType =
  | "sittella:design-ready"
  | "sittella:element-selected"
  | "sittella:iframe-blocked"
  | "sittella:send-followup-turn";
type ParentToChildType = "sittella:set-state" | "sittella:call-tool";
const parentInboundDirection: Equal<ParentInbound["type"], ChildToParentType> = true;
const runtimeInboundDirection: Equal<RuntimeInbound["type"], ChildToParentType> = true;
const parentOutboundDirection: Equal<ParentOutbound["type"], ParentToChildType> = true;
const runtimeOutboundDirection: Equal<RuntimeOutbound["type"], ParentToChildType> = true;

void selectionMatches;
void inboundMatches;
void outboundMatches;
void parentInboundDirection;
void runtimeInboundDirection;
void parentOutboundDirection;
void runtimeOutboundDirection;

describe("surface contract", () => {
  it("matches T-55 with explicit per-message directions", () => {
    expect(
      selectionMatches &&
        inboundMatches &&
        outboundMatches &&
        parentInboundDirection &&
        runtimeInboundDirection &&
        parentOutboundDirection &&
        runtimeOutboundDirection,
    ).toBe(true);
  });


  it("accepts the runtime Apply envelope and rejects malformed or reversed traffic", () => {
    expect(
      parseDesignSurfaceMessage({
        type: "sittella:send-followup-turn",
        payload: { content: '{"edits":[]}' },
      }),
    ).toEqual({
      type: "sittella:send-followup-turn",
      payload: { content: '{"edits":[]}' },
    });
    expect(
      parseDesignSurfaceMessage({
        type: "sittella:send-followup-turn",
        payload: { content: 42 },
      }),
    ).toBeNull();
    expect(
      parseDesignSurfaceMessage({
        type: "sittella:set-state",
        payload: { theme: "dark", pickerEnabled: true, devicePixelRatio: 2 },
      }),
    ).toBeNull();
    expect(
      parseDesignSurfaceMessage({
        type: "sittella:call-tool",
        payload: { name: "design.apply", arguments: {} },
      }),
    ).toBeNull();
  });
});
