"use strict";

const COMMANDS = {
  "/help": {
    description: "Show available ECLIPSEVEX AI commands.",
    prompt: "Explain the available ECLIPSEVEX AI commands and their limitations.",
    requiresTools: false
  },
  "/tools": {
    description: "Explain available tools and their capabilities.",
    prompt: "Inspect the tools actually available to this agent. Explain their real capabilities and limitations. Do not claim a tool exists unless it is available.",
    requiresTools: false
  },
  "/summarize": {
    description: "Summarize text, documents, or transcripts.",
    prompt: "Summarize the supplied material accurately. Preserve key facts, decisions, caveats, and important figures. Use concise headings and bullet points. Never invent missing information.",
    requiresTools: false
  },
  "/draft": {
    description: "Draft professional content from notes or instructions.",
    prompt: "Create a complete, polished draft that follows the user's purpose, audience, and requested format. Do not invent personal details or unsupported facts.",
    requiresTools: false
  },
  "/rewrite": {
    description: "Rewrite text for clarity, grammar, or tone.",
    prompt: "Rewrite the supplied text according to the user's instructions. Preserve its intended meaning and factual claims. Return the complete revised text.",
    requiresTools: false
  },
  "/translate": {
    description: "Translate text while preserving meaning and terminology.",
    prompt: "Translate the supplied text into the requested language. Preserve meaning, names, formatting, and technical terminology. If the target language is unspecified, ask which language is wanted.",
    requiresTools: false
  },
  "/action-items": {
    description: "Extract tasks, owners, and deadlines from supplied material.",
    prompt: "Extract actionable tasks from the supplied material. List the task, assigned person if explicitly identified, deadline if explicitly stated, and unresolved questions. Do not invent owners or deadlines.",
    requiresTools: false
  },
  "/analyze": {
    description: "Analyze a document, dataset, technical issue, or report.",
    prompt: "Analyze the supplied material systematically. Identify its main findings, evidence, assumptions, risks, and limitations. Use available tools when external research or file inspection is necessary; distinguish evidence from inference.",
    requiresTools: true
  },
  "/search": {
    description: "Search the web for a specific topic.",
    prompt: "Use the available web search tool to search for the user's topic. Report findings and source URLs. Clearly distinguish verified facts from uncertain claims.",
    requiresTools: true
  },
  "/fetch": {
    description: "Retrieve and summarize a public web page.",
    prompt: "Use the available HTTP or web-fetch tool to retrieve the requested public page. Summarize its relevant content and cite the source. Do not bypass authentication or access controls.",
    requiresTools: true
  },
  "/research": {
    description: "Research a topic using available sources.",
    prompt: "Research the user's topic using available web-search and fetch tools. Provide a structured summary with source URLs and note uncertainties.",
    requiresTools: true
  },
  "/deepresearch": {
    description: "Conduct a deeper, multi-source investigation.",
    prompt: "Conduct a multi-step investigation using available research tools. Compare independent sources, identify disagreements, and provide a structured report with source URLs. Do not fabricate research or citations.",
    requiresTools: true
  },
  "/factcheck": {
    description: "Check a claim against available sources.",
    prompt: "Fact-check the user's claim using available web research tools. Give a verdict with reasoning, supporting sources, conflicting evidence, and any limitations.",
    requiresTools: true
  },
  "/code": {
    description: "Implement a coding task in the authorized workspace.",
    prompt: "Implement the requested coding task in the authorized project workspace. Inspect relevant files first, preserve unrelated changes, and report exactly which files were changed.",
    requiresTools: true
  },
  "/debug": {
    description: "Investigate a bug and its cause.",
    prompt: "Debug the reported problem. Inspect relevant code and evidence before proposing a fix. Make changes only when justified, and report the cause and validation results.",
    requiresTools: true
  },
  "/fix": {
    description: "Fix a problem in the authorized project.",
    prompt: "Diagnose and fix the reported issue in the authorized project workspace. Inspect the relevant code first, preserve unrelated changes, and validate the fix when possible.",
    requiresTools: true
  },
  "/review": {
    description: "Review code for bugs and regressions.",
    prompt: "Review the relevant code for correctness, security, maintainability, and regressions. Prioritize concrete findings and cite file paths and line numbers where possible. Do not modify files unless explicitly requested.",
    requiresTools: true
  },
  "/test": {
    description: "Run relevant, safe project tests.",
    prompt: "Inspect the project's documented test commands and run the most relevant safe tests. Do not invent test results. Report commands run, results, and failures.",
    requiresTools: true
  },
  "/build": {
    description: "Validate or build the authorized project.",
    prompt: "Inspect the project's build configuration and use an appropriate existing build command. Do not deploy, publish, or install anything without explicit authorization. Report the actual result.",
    requiresTools: true
  },
  "/inspect": {
    description: "Inspect files in the authorized workspace.",
    prompt: "Inspect the relevant files within the authorized workspace and report their actual contents or structure. Do not modify files.",
    requiresTools: true
  },
  "/read": {
    description: "Read a file in the authorized workspace.",
    prompt: "Read the requested file only within the authorized workspace. Summarize or return the relevant contents. Do not modify it.",
    requiresTools: true
  },
  "/write": {
    description: "Create or update a workspace file.",
    prompt: "Create or update the requested file only within the authorized workspace. Inspect existing content first, preserve unrelated data, and report the resulting path. Do not overwrite unrelated files without confirmation.",
    requiresTools: true
  },
  "/backup": {
    description: "Back up specified workspace files.",
    prompt: "Back up the requested files within the authorized workspace. Use unique backup names, preserve the originals, and report the backup paths. Do not delete originals.",
    requiresTools: true
  },
  "/validate": {
    description: "Validate project files or configuration.",
    prompt: "Validate the requested files or project configuration using appropriate existing checks. Prefer read-only validation and report actual findings.",
    requiresTools: true
  },
  "/terminal": {
    description: "Request a controlled terminal operation.",
    prompt: "Perform the requested terminal task only if the available tools and permissions allow it. Stay within the authorized project workspace, use the narrowest appropriate command, and seek confirmation before destructive or consequential actions. Never expose secrets.",
    requiresTools: true
  }
};

const ALIASES = {
  "/sum": "/summarize",
  "/polish": "/rewrite"
};

function parseSlashCommand(message) {
  const text = String(message || "").trim();
  const match = text.match(/^(\/[a-z][a-z0-9_-]*)(?:\s+([\s\S]*))?$/i);

  if (!match) return null;

  const requestedName = match[1].toLowerCase();
  const name = ALIASES[requestedName] || requestedName;
  const definition = COMMANDS[name];

  if (!definition) return null;

  return {
    name,
    args: (match[2] || "").trim(),
    description: definition.description,
    prompt: definition.prompt,
    requiresTools: definition.requiresTools
  };
}

function buildCommandPrompt(command, originalMessage) {
  if (!command) return String(originalMessage || "");

  const args = command.args || "(No additional arguments provided.)";
  const original = String(originalMessage || "").trim();
  const contextSection = original
    ? [
        "",
        "Original user message and available context:",
        original,
        "",
        "Use the original context and supplied attachments as task inputs. "
          + "Do not assume a file has been read merely because its name appears."
      ]
    : [];

  return [
    "ECLIPSEVEX AI SLASH COMMAND",
    `Command: ${command.name}`,
    `Purpose: ${command.description}`,
    "",
    "User's command arguments:",
    args,
    ...contextSection,
    "",
    "Execution requirements:",
    command.prompt,
    "",
    "Safety and accuracy:",
    "- Use actual available tools for operations that require them.",
    "- Never claim an operation succeeded unless a tool confirms it.",
    "- Keep file operations inside the authorized workspace.",
    "- Preserve unrelated user changes and existing project behavior.",
    "- Do not reveal credentials, tokens, or environment secrets.",
    "- Ask for confirmation before destructive or consequential actions.",
    "- Report errors and limitations honestly."
  ].join("\n");
}

function getCommandHelp() {
  return Object.entries(COMMANDS)
    .map(([name, command]) => `${name} — ${command.description}`)
    .concat([
      "/teachme — enter the existing teaching mode",
      "/normal — exit teaching mode",
      "/exit-teachme — exit teaching mode",
      "",
      "Image requests continue to use the existing image-generation flow."
    ])
    .join("\n");
}


function getDirectSlashResponse(command) {
  if (!command || command.requiresTools) return null;

  if (command.name === "/help") {
    return getCommandHelp();
  }

  if (command.name === "/tools") {
    return [
      "ECLIPSEVEX AI — configured OpenJarvis tools",
      "",
      "Research: web_search, http_request, retrieval",
      "Files and code: file_read, file_write, apply_patch, repl, code_interpreter",
      "Terminal: shell_exec, docker_shell_exec, code_interpreter_docker",
      "Git: git_status, git_diff, git_log, git_commit",
      "Knowledge: kg_query, kg_neighbors, kg_add_entity, kg_add_relation, knowledge_sql, db_query",
      "Memory: memory_search, memory_retrieve, memory_store, memory_manage, memory_index",
      "Images: image_generate",
      "Other configured tools include calculator, get_weather, pdf_extract, think, skill_manage, audio_transcribe, and text_to_speech.",
      "",
      "Tool configuration does not guarantee availability or successful execution. Permissions and runtime results determine what can actually run."
    ].join("\n");
  }

  return null;
}

module.exports = {
  COMMANDS,
  parseSlashCommand,
  buildCommandPrompt,
  getCommandHelp,
  getDirectSlashResponse
};
