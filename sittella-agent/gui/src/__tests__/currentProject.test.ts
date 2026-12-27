import { describe, expect, it } from "vitest";
import {
  currentProjectInfoReducer,
  resetSidebarReadiness,
  selectHasActiveProject,
  setCurrentProjectInfo,
} from "../features/Chat/currentProject";
import { setUpStore } from "../app/store";

describe("currentProjectInfoReducer", () => {
  it("preserves workspace roots when the same project update omits roots", () => {
    let state = currentProjectInfoReducer(
      undefined,
      setCurrentProjectInfo({
        name: "sittella",
        workspaceRoots: ["/tmp/a/sittella"],
      }),
    );

    state = currentProjectInfoReducer(
      state,
      setCurrentProjectInfo({ name: "sittella" }),
    );

    expect(state.workspaceRoots).toEqual(["/tmp/a/sittella"]);
  });

  it("uses workspace roots, not matching names, for known project identity", () => {
    let state = currentProjectInfoReducer(
      undefined,
      setCurrentProjectInfo({
        name: "sittella",
        workspaceRoots: ["/tmp/a/sittella"],
      }),
    );

    state = currentProjectInfoReducer(
      state,
      setCurrentProjectInfo({
        name: "sittella",
        workspaceRoots: ["/tmp/b/sittella"],
      }),
    );

    expect(state.workspaceRoots).toEqual(["/tmp/b/sittella"]);
  });

  it("does not reset project identity for the compatibility readiness reset action", () => {
    const state = currentProjectInfoReducer(
      {
        name: "sittella",
        workspaceRoots: ["/tmp/a/sittella"],
      },
      resetSidebarReadiness(),
    );

    expect(state).toEqual({
      name: "sittella",
      workspaceRoots: ["/tmp/a/sittella"],
    });
  });

  it("treats a name-only project as active", () => {
    const store = setUpStore({
      current_project: { name: "sittella" },
    });

    expect(selectHasActiveProject(store.getState())).toBe(true);
  });

  it("keeps an empty-roots project active when it still has a name", () => {
    const store = setUpStore({
      current_project: { name: "sittella", workspaceRoots: [] },
    });

    expect(selectHasActiveProject(store.getState())).toBe(true);
  });

  it("does not treat an unnamed empty-roots backend snapshot as active", () => {
    const store = setUpStore({
      current_project: { name: "", workspaceRoots: [] },
    });

    expect(selectHasActiveProject(store.getState())).toBe(false);
  });

  it("does not let config fallback make an unnamed empty-roots snapshot active", () => {
    const store = setUpStore({
      config: {
        host: "vscode",
        lspPort: 8001,
        themeProps: {},
        currentWorkspaceName: "sittella",
      },
      current_project: { name: "", workspaceRoots: [] },
    });

    expect(selectHasActiveProject(store.getState())).toBe(false);
  });
});
