import { useAppSelector } from "../../../hooks";
import { useGetGitStatusQuery } from "../../../services/sittella/gitRead";
import { selectFocusedChatWorkspaceRoots } from "../workspaceSlice";

export function useGitStatus() {
  return useGetGitStatusQuery(useAppSelector(selectFocusedChatWorkspaceRoots));
}
