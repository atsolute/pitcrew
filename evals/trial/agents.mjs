// Preferences are relative to the guest home. Skills are relative to the fixture.
export function pathsFor(agent) {
  switch (agent) {
    case "codex":
      return { preferences: ".codex/AGENTS.md", skill: ".agents/skills/pitcrew" };
    case "grok":
      // Assumes default Claude compatibility. Confirm discovery in the isolation pilot.
      return { preferences: ".claude/CLAUDE.md", skill: ".grok/skills/pitcrew" };
    case "antigravity":
      return { preferences: ".gemini/GEMINI.md", skill: ".agents/skills/pitcrew" };
    default:
      throw new Error(`Unknown trial agent: ${agent}`);
  }
}

// Equal limits where a CLI has the switch: no saved memory, subagents or web search.
// Antigravity's help shows no switch for any of the three.
export function commandFor(agent, request, model, effort) {
  if ([request, model, effort].some(value => typeof value !== "string" || !value.trim() || value.startsWith("-"))) {
    throw new Error("Expected a request, model and effort without leading flags");
  }
  if (/claude/i.test(model)) throw new Error("Claude models are excluded from this trial");
  switch (agent) {
    case "codex":
      return { file: "codex", args: [
        "--no-daemon", "exec", "--json", "--ephemeral", "--sandbox", "workspace-write",
        "--no-read-memories", "--no-subagents", "--disable", "multi_agent", "--disable", "multi_agent_v2", "--web-search", "disabled",
        "--model", model, "--effort", effort, "--", request,
      ] };
    case "grok":
      return { file: "grok", args: [
        "--sandbox", "enabled", "--no-memory", "--no-subagents", "--disable-web-search",
        "--output-format", "stream-json", "--model", model, "--reasoning-effort", effort, "--single", request,
      ] };
    case "antigravity":
      return { file: "agy", args: [
        "--sandbox", "--no-server", "--output-format", "stream-json", "--model", model, "--effort", effort, "--print", request,
      ] };
    default:
      throw new Error(`Unknown trial agent: ${agent}`);
  }
}
