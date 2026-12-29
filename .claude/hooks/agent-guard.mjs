// Keeps the developer out of git writes, and keeps the designer, marketing,
// sales, researcher, and agent-factory roles inside their own folders.
// Exit code 2 blocks the tool call and shows the message to the agent.
// This catches mistakes; it is not a security sandbox.
import path from "node:path";

const role = process.argv[2];

function block(message) {
  console.error(message);
  process.exit(2);
}

// Roles that may only Edit or Write inside one folder, relative to the project root.
const areas = {
  designer: {
    dir: "design",
    message: "The designer only edits files in design/. Write a spec for the developer instead.",
  },
  marketing: {
    dir: "business/marketing",
    message: "Marketing only edits files in business/marketing/. Put site changes in a brief for the designer and developer.",
  },
  sales: {
    dir: "business/sales",
    message: "Sales only edits files in business/sales/. Customer details belong in business/sales/private/.",
  },
  researcher: {
    dir: "business/research",
    message: "The researcher only edits files in business/research/. Report findings instead of changing other files.",
  },
  "agent-factory": {
    dir: ".claude/agents",
    message: "agent-factory only edits files in .claude/agents/. Describe guard or settings changes for the developer instead.",
  },
};

try {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    block("agent-guard could not read the tool call, so it was blocked.");
  }
  if (!input || typeof input !== "object") {
    block("agent-guard could not read the tool call, so it was blocked.");
  }

  const tool = input.tool_input ?? {};

  if (role === "developer") {
    const readOnly = new Set([
      "status", "diff", "log", "show", "blame", "grep", "ls-files", "rev-parse",
    ]);
    const command = tool.command ?? "";
    const git = /\bgit(?:\s+(?:-[Cc]\s+\S+|--?\S+))*\s+([a-z][a-z-]*)/g;
    for (const [, subcommand] of command.matchAll(git)) {
      if (!readOnly.has(subcommand)) {
        block(`"git ${subcommand}" belongs to the qa agent. Leave changes uncommitted.`);
      }
    }
    if (/(?:^|[\s;&|(])gh\s+[a-z]/.test(command)) {
      block("GitHub actions belong to the qa agent.");
    }
  } else if (Object.hasOwn(areas, role)) {
    const { dir, message } = areas[role];
    const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;
    if (typeof root !== "string" || !root) {
      block("agent-guard could not find the project folder, so it was blocked.");
    }
    const target = path.resolve(root, tool.file_path ?? "");
    // A relative path that starts with ".." means the target is outside the
    // folder. This also catches lookalikes such as business/sales-old/.
    const relative = path.relative(path.join(root, dir), target);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
      block(message);
    }
  } else {
    block(`agent-guard: unknown role "${role}".`);
  }
} catch (error) {
  block(`agent-guard hit an error, so the tool call was blocked: ${error?.message ?? error}`);
}
