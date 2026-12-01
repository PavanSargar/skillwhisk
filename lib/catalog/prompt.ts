import { recipeOptions, skillWhiskRulesLabel, type OptionId, type Profile, type Recipe, type RecipeOptionValue } from "./recipes";
import { agents, resourceRegistry, type Agent, type BoosterId, type ResourceId } from "./resources";
import { styles, type StyleId } from "./styles";

export const maxBriefLength = 1500;

export interface PromptSettings {
  agent: Agent;
  style: StyleId;
  brief: string;
  boosters: readonly BoosterId[];
  choices: Partial<Record<OptionId, string>>;
}

export type PromptRecipe = Pick<Recipe, "title" | "summary" | "deliverable" | "delivery" | "workflow" | "stack" | "style" | "profile" | "options" | "boosters" | "defaultBoosters" | "rules"> & {
  checks: readonly string[];
  resources: readonly ResourceId[];
};

export function defaultPromptSettings(recipe: Pick<PromptRecipe, "style" | "options" | "defaultBoosters">): PromptSettings {
  return {
    agent: "universal",
    style: recipe.style,
    brief: "",
    boosters: recipe.defaultBoosters,
    choices: Object.fromEntries(recipe.options.map(({ id, default: initial }) => [
      id, initial ?? recipeOptions[id].values[0].value,
    ])),
  };
}

const webAccess = "Walk the primary journey with keyboard only. Check visible focus, logical order, accessible names, readable contrast, zoom and reduced motion. Use axe where available and manually check behavior that automation cannot assess.";
const appChecks = "Verify real actions and persisted data where required. Exercise relevant loading, empty, invalid, pending, failure and success states. Provide a clear recovery path.";
const mediaPlayback = "Inspect the full export for readable text, timing, safe margins and intelligible audio. Include accurate captions or a transcript where there is speech. Avoid unnecessary flashing.";

type GeneralProfile = Exclude<Profile, "security-audit">;

const qualityChecks: Record<GeneralProfile, readonly string[]> = {
  "public-web": [
    webAccess,
    "Check mobile navigation and every key page at narrow and desktop widths. Remove horizontal document overflow and optimize images with stable dimensions and appropriate alternatives.",
    "Check working buttons, links and footer destinations, clickable logo and contact paths where applicable, page titles, descriptions, favicon, a useful 404 and the current copyright year. Remove placeholder text and unused navigation.",
    "Verify forms with both valid and invalid submissions and useful success and error feedback.",
  ],
  "web-app": [webAccess, appChecks, "Use fixtures to verify core flows, including a narrow-screen layout and any applicable permission boundaries."],
  mobile: [
    "Check platform accessibility labels and roles, screen-reader order, large text, touch targets, safe areas and software keyboard behavior.",
    appChecks, "Use a device or emulator when available. Exercise relevant permission, offline and restart states, and record which device scenarios you ran.",
  ],
  media: [
    mediaPlayback,
    "Report the rendered file, exact media properties, source assets and applicable permissions. If you cannot render locally, deliver editable source and the exact render command, and state that the export is pending.",
  ],
  audit: [webAccess, "Capture a reproducible baseline, validate the changed flow afterward, and report evidence and any findings still open."],
  analysis: [
    "Work from supplied material, public references you can inspect, or systems and code the user owns or has permission to analyze. Cite only observed locations or the ranges supplied. Label reconstructions, assumptions and unknowns explicitly, including unseen validation or authentication.",
    "For a prototype, use original or licensed materials and verify the relevant responsive, keyboard and accessible interaction behavior.",
  ],
};

const styleContext: Record<GeneralProfile, string> = {
  "public-web": "Apply this direction to the website.",
  "web-app": "Apply this direction to the interface while keeping data and controls easy to read.",
  mobile: "Adapt this direction to native controls, navigation and platform accessibility conventions.",
  media: "Apply this direction to frames, titles, transitions and any thumbnail or end card.",
  audit: "Use this direction for any new or revised UI within the agreed patch scope.",
  analysis: "Use this direction for any prototype or visual deliverable without altering what the evidence shows.",
};

const offlineAuditScope = "Use existing offline, read-only analysis on those artifacts. Exclude live probing, vulnerability reproduction, exploit payloads, credential testing, new load generation, and changes to the target or its files.";

function rulesSection(rules: PromptRecipe["rules"]) {
  return rules?.length
    ? `## ${skillWhiskRulesLabel}\n${rules.map(({ title, guidance }) => `- **${title}.** ${guidance}`).join("\n")}`
    : "";
}

function acceptanceChecks(recipe: PromptRecipe, choices: PromptSettings["choices"]) {
  if (recipe.profile === "security-audit") {
    return [
      ...recipe.checks,
      "Give each finding a severity, confidence, affected component, evidence reference, impact, and recommended mitigation. Explicitly list unverified controls and gaps.",
      "Redact credentials, tokens, personal data, and sensitive values in the report.",
    ];
  }
  const optionChecks = selectedOptions(recipe, choices).flatMap(({ option }) => option.checks ?? []);
  if (recipe.delivery === "design-report") return [...recipe.checks, ...optionChecks];
  return [...recipe.checks, ...optionChecks, ...(recipe.delivery === "rendered-mp4" ? [mediaPlayback] : qualityChecks[recipe.profile])];
}

function selectedOptions(recipe: Pick<PromptRecipe, "options">, choices: PromptSettings["choices"]) {
  return recipe.options.map(({ id, default: initial }) => {
    const { label } = recipeOptions[id];
    const values: readonly RecipeOptionValue[] = recipeOptions[id].values;
    const option = values.find(({ value }) => value === choices[id])
      ?? values.find(({ value }) => value === initial)
      ?? values[0];
    return { label, option };
  });
}

export function recipeResourceIds(recipe: Pick<PromptRecipe, "options" | "resources">, choices: PromptSettings["choices"] = {}) {
  const optionResources = selectedOptions(recipe, choices).flatMap(({ option }) => option.resources ?? []);
  return [...new Set([...recipe.resources, ...optionResources])];
}

export function composeReviewPrompt(recipe: PromptRecipe, settings: PromptSettings) {
  const brief = settings.brief.trim().slice(0, maxBriefLength);
  const security = recipe.profile === "security-audit";
  const designReport = recipe.delivery === "design-report";
  const choices = selectedOptions(recipe, settings.choices).map(({ label, option }) => `- ${label}: ${option.label}`);
  const configuration = security ? choices : [`- ${designReport ? "Report style" : "Visual direction"}: ${styles[settings.style].name}`, ...choices];
  const scope = security
    ? "Review the completed report against the authorized artifacts and redacted evidence supplied by the user. Ask for the report or evidence if it is missing."
    : designReport
      ? "Review the completed design report against the supplied screen or source and the applicable Apple guidelines. Verify that recommendations follow from the evidence."
      : "Review the existing result the user supplies or identifies in their workspace. If it is missing, ask for the artifact or location. Use available, non-destructive checks on authorized artifacts and local test fixtures. Leave project files and deliverables as they are.";

  return [
    `# Review the result · ${recipe.title}`,
    `## Expected deliverable\n${recipe.deliverable}`,
    brief && `## ${security ? "Audit scope supplied by the user" : recipe.delivery === "rendered-mp4" ? "Video brief" : "Project brief"}\n${brief}`,
    configuration.length > 0 && `## Selected settings\n${configuration.join("\n")}`,
    `## Review scope\n${scope}`,
    security && offlineAuditScope,
    security && rulesSection(recipe.rules),
    `## Acceptance checks\nUse these as review criteria for the existing result.\n${acceptanceChecks(recipe, settings.choices).map((check) => `- [ ] ${check}`).join("\n")}`,
    "## Review report\nFor each applicable check, record Pass, Fail, or Unverified and cite the evidence or explain what is missing. Mark checks outside the scope Not applicable with a reason. Cite the relevant file, screenshot, test result, or media timestamp where available. Summarize the highest-impact fixes and the next check to verify each one.",
  ].filter(Boolean).join("\n\n");
}

function resourceLine(id: ResourceId, agent: Agent, referenceOnly = false) {
  const resource = resourceRegistry[id];
  const citation = `- [${resource.name}](${resource.url}) (${resource.kind}) — ${resource.role}`;
  if (referenceOnly) return citation;
  const reference = resource.documentedAgents && agent !== "universal" && !resource.documentedAgents.includes(agent);
  const notes = [
    reference ? "Use as a reference on this agent and follow the fallback for the corresponding step." : "",
    resource.setup,
    resource.setupUrl ? `[Official setup](${resource.setupUrl}).` : "",
    resource.fallback ? `Fallback: ${resource.fallback}` : "",
  ].filter(Boolean).join(" ");
  return `${citation}${notes ? `\n  ${notes}` : ""}`;
}

export function composePrompt(recipe: PromptRecipe, settings: PromptSettings) {
  const style = styles[settings.style];
  const agent = agents[settings.agent];
  const brief = settings.brief.trim().slice(0, maxBriefLength);
  const boosters = recipe.boosters.filter((id) => settings.boosters.includes(id));
  const rules = rulesSection(recipe.rules);
  const resources = recipeResourceIds(recipe, settings.choices);
  const checks = `## Acceptance checks\n${acceptanceChecks(recipe, settings.choices).map((check) => `- [ ] ${check}`).join("\n")}`;

  if (recipe.profile === "security-audit") {
    return [
      `# ${recipe.title}`,
      recipe.summary,
      brief && `## Audit scope supplied by the user\n${brief}`,
      "## Read-only scope\nReview only the authorized app, site, server, or local source named or supplied by the user. Work from provided code, configuration, redacted exports, and completed test results. Use URLs and hostnames as scope identifiers. Request the missing artifacts if evidence is insufficient.",
      offlineAuditScope,
      `## Tools and setup · ${agent.name}\nUse the linked resources as references for interpreting the supplied material. Follow the read-only scope when a linked workflow describes other actions.`,
      [...resources, ...boosters].map((id) => resourceLine(id, settings.agent, true)).join("\n"),
      rules,
      `## Workflow\n${recipe.workflow}`,
      `## Deliverable\n${recipe.deliverable}\n- ${style.name}: Apply this style to report presentation only. Plain Markdown is sufficient.`,
      checks,
    ].filter(Boolean).join("\n\n");
  }

  const choices = selectedOptions(recipe, settings.choices).map(({ label, option }) => `- ${label} · ${option.label}. ${option.instruction}`);
  const analysis = recipe.profile === "analysis";
  const renderMp4 = recipe.delivery === "rendered-mp4";
  const designReport = recipe.delivery === "design-report";
  const setup = renderMp4
    ? "Check for usable rendering tools and a permitted voice in the current session before starting. Use an available local renderer if the skill is unavailable and follow the host's permission prompts."
    : "Check available tools first. Propose documented project-level setup only when it materially helps and follow the host's permission prompts. If a tool or integration is unavailable, continue with the workflow below using existing tools, local fixtures or a manual check. Keep secrets in the intended configuration environment.";
  const instructions = designReport ? [recipe.workflow, "Return the findings as a report and leave the supplied app and design files as they are."] : [
    recipe.workflow,
    renderMp4
      ? "Run the render in this session and save the finished video as faceless-short.mp4. Use the simplest rendering workflow that can produce the requested video."
      : "Use the simplest implementation that delivers the stated outcome. Follow the user's project constraints and treat the starting stack as a default. Reuse existing work and ask for essential input only when it would change the result. Use realistic labeled sample data when real inputs are unavailable.",
    renderMp4
      ? "Verify that the MP4 exists and plays, then attach the file in your response or give its absolute path in the shared workspace. If rendering is blocked, name the missing requirement and report that the MP4 is pending."
      : "Run the applicable checks and report what actually passed along with any checks you could not run.",
  ];
  const visualDirection = designReport ? "Apply this style to report presentation only." : `${style.guidance} ${styleContext[recipe.profile]}`;
  return [
    `# ${recipe.title}`,
    recipe.summary,
    brief && `## ${renderMp4 ? "Video brief" : "Project brief"}\n${brief}`,
    `## Deliverable\n${recipe.deliverable}`,
    `## ${renderMp4 ? "Rendering and visual direction" : "Stack and visual direction"}\n- ${renderMp4 ? "Suggested render tools" : "Recommended starting stack"}: ${recipe.stack}\n- ${style.name}: ${visualDirection}`,
    choices.join("\n"),
    `## Tools and setup · ${agent.name}\n${analysis
      ? "Use the upstream Reverse Engineer Anything skill as the sole specialized analysis resource. Apply it to supported, authorized builds when the question needs artifact evidence. Scope the work to observable behavior and documented access. When available evidence is sufficient or the REA connection is unavailable, work from the supplied material and record whether REA was applicable and used."
      : agent.guidance}${!analysis && "url" in agent ? ` Official guide: ${agent.url}` : ""}`,
    !analysis && !designReport && setup,
    resources.map((id) => resourceLine(id, settings.agent)).join("\n"),
    boosters.length > 0 && `### Optional workflow boosters\n${boosters.map((id) => resourceLine(id, settings.agent)).join("\n")}`,
    rules,
    `## Workflow\n${instructions.map((step, index) => `${index + 1}. ${step}`).join("\n")}`,
    checks,
  ].filter(Boolean).join("\n\n");
}
