import type { OnboardingRepo } from "@/types/onboarding";

interface AnalysisData {
  readme: string | null;
  fileTree: { path: string; type: "blob" | "tree" }[];
  commitMessages: string[];
  dependencyFiles: { filename: string; content: string }[];
}

export function buildAnalysisPrompt(
  repo: OnboardingRepo,
  data: AnalysisData
): string {
  const sections: string[] = [];

  // Repo info
  sections.push(`# Repository: ${repo.full_name}`);
  if (repo.description) sections.push(`Description: ${repo.description}`);
  if (repo.language) sections.push(`Primary language: ${repo.language}`);
  if (repo.topics.length > 0)
    sections.push(`Topics: ${repo.topics.join(", ")}`);

  // File tree (filter to 2 levels, max 500)
  const filteredTree = data.fileTree
    .filter((n) => {
      const depth = n.path.split("/").length;
      return depth <= 3;
    })
    .slice(0, 500);
  if (filteredTree.length > 0) {
    sections.push("\n## File Tree");
    sections.push(
      filteredTree.map((n) => `${n.type === "tree" ? "📁" : "📄"} ${n.path}`).join("\n")
    );
  }

  // Dependency files (cap 10k chars each)
  if (data.dependencyFiles.length > 0) {
    sections.push("\n## Dependency Files");
    for (const dep of data.dependencyFiles) {
      const content = dep.content.slice(0, 10000);
      sections.push(`\n### ${dep.filename}\n\`\`\`\n${content}\n\`\`\``);
    }
  }

  // Commit messages (last 200, cap 8k chars)
  const commits = data.commitMessages.slice(0, 200);
  if (commits.length > 0) {
    const commitsText = commits.join("\n").slice(0, 8000);
    sections.push(`\n## Recent Commit Messages\n${commitsText}`);
  }

  // README (cap 4k chars)
  if (data.readme) {
    sections.push(
      `\n## README\n${data.readme.slice(0, 4000)}`
    );
  }

  const repoContext = sections.join("\n");

  return `You are an expert developer onboarding assistant. Analyze this repository and generate comprehensive onboarding documentation for a new developer joining the team.

${repoContext}

Based on the above repository information, generate:

1. **brief_description**: A concise 1-2 sentence description of what this project does.

2. **setup_instructions**: Detailed step-by-step setup instructions in markdown format. Include:
   - Prerequisites (Node.js version, tools needed)
   - Clone and install steps
   - Environment variable setup
   - How to run the development server
   - How to run tests
   - Any database or service setup needed

3. **important_modules**: The key directories/modules a new developer should understand first. For each:
   - path: the directory path
   - description: what it contains and why it matters
   - files: the most important files to read first

4. **commands**: Essential commands the developer will use daily:
   - label: human-readable name
   - command: the actual command
   - note: optional context

5. **env_variables**: Environment variables needed:
   - name: variable name
   - description: what it's for
   - required: boolean
   - example: example value (use placeholders for secrets)

Be thorough but concise. Focus on what a new developer needs to be productive quickly.`;
}
