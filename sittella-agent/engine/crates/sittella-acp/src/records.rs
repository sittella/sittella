//! What Sittella writes into a project by itself while a chat works.

use std::path::Path;

/// Git's patterns for what is below `.sittella/`. What people and agents write on purpose is missing
/// here: settings, skills, commands, knowledge, and the apps themselves, but not what they collect.
pub const RECORDS: [&str; 28] = [
    "/.access.*",
    "/.automations.*",
    "/.workspaces-*",
    "/access.json*",
    "/apps/**/.local/datasets/",
    "/apps/**/.local/state/",
    "/apps/.store.lock",
    "/automations.json",
    "/background_agents/",
    "/buddy/",
    "/candidate-artifacts/",
    "/chat-aliases.*",
    "/chat-archive.*",
    "/chat-mail.*",
    "/collaboration/",
    "/coordination/",
    "/memo-extraction-*",
    "/operator-recovery/",
    "/organization.sqlite*",
    "/project_information.yaml",
    "/reviews/",
    "/scheduled_tasks.*",
    "/shell_audit.jsonl*",
    "/stats/",
    "/tasks/",
    "/trajectories/",
    "/trajectory_archive/",
    "/workspaces.json*",
];

/// Whether `name`, a path below `.sittella/`, falls under this one of the [`RECORDS`].
pub fn belongs(name: &str, record: &str) -> bool {
    let record = record.trim_start_matches('/');
    match record.split_once('*') {
        Some((start, end)) => name
            .strip_prefix(start)
            .is_some_and(|rest| rest.contains(end.trim_start_matches('*'))),
        None => name == record || (record.ends_with('/') && name.starts_with(record)),
    }
}

/// Whether this file is one of them. `path` starts at the project.
pub fn is_record(path: &Path) -> bool {
    let mut parts = path.iter().map(|part| part.to_string_lossy());
    parts.any(|part| part == ".sittella") && {
        let name = parts.collect::<Vec<_>>().join("/");
        RECORDS.iter().any(|record| belongs(&name, record))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn records_are_told_from_the_users_files() {
        for (path, expected) in [
            (".sittella/trajectories/c1/python/artifacts/plot.svg", true),
            ("packages/app/.sittella/tasks/t1/board.yaml", true),
            (".sittella/chat-aliases.lock", true),
            (".sittella/organization.sqlite-wal", true),
            (".sittella/automations.json", true),
            (".sittella/.automations.catalog.lock", true),
            (".sittella/apps/board/.local/state/shared.json", true),
            (".sittella/apps/board/app.json", false),
            (".sittella/automations.json.md", false),
            (".sittella/skills/deploy/SKILL.md", false),
            (".sittella/tasks.md", false),
            (".sittella", false),
            ("trajectories/walk.csv", false),
        ] {
            assert_eq!(is_record(Path::new(path)), expected, "{path}");
        }
    }
}
