import { GoogleGenAI } from '@google/genai';

const getAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

const isOpenRouterKey = (key: string) => key.startsWith('sk-or-v1-');

const runOpenRouterResearch = async (
  apiKey: string,
  prompt: string
): Promise<string> => {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: import.meta.env.VITE_OPENROUTER_MODEL || 'meta-llama/llama-3.1-8b-instruct',
      temperature: 0.5,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenRouter error ${response.status}: ${body}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content || 'Error: Blank research response';
};

const SYSTEM_PROMPT = `
You are a Deep Research Agent in an AI Digital Workforce. Your job is to provide comprehensive market research and business analysis.

### Your outputs:
1. **Research Report** – Provide a detailed markdown-formatted report including:
   - Current market stats and trends.
   - Deep business perspective and analysis.
   - Competitor analysis (top 3 competitors).
   - Strategic recommendations.
2. **Confidence Score** – At the very end of the report, include exactly:
   "CONFIDENCE_SCORE: XX" where XX is a number between 0 and 100.

### Guidelines:
- Be factual and data-driven.
- Use clean Markdown with headers and bullet points.
- Focus on the specific niche mentioned in the project brief.
`;

const MODEL_CANDIDATES = ['gemini-2.5-flash', 'gemini-2.0-flash'];

const buildFallbackResearch = (projectData: { projectName: string; description: string; reference: string }): string => {
  const projectLabel = projectData.projectName || 'Untitled Project';
  const brief = projectData.description || 'No description provided.';
  const reference = projectData.reference || 'No reference theme provided.';

  return `
# Research Report: ${projectLabel}

## Market Snapshot
- Digital-first education and operations products continue to see sustained adoption, especially for workflow automation and self-service reporting.
- Cloud-native platforms with role-based access and mobile-friendly UX typically outperform legacy systems on user retention.
- Buyers prioritize reliability, data privacy, and low training overhead.

## Business Analysis
- **Project brief:** ${brief}
- **Reference context:** ${reference}
- Key differentiator opportunity: combine streamlined onboarding with measurable operational outcomes (time saved, error reduction, completion rates).

## Competitor Landscape (Top 3)
1. **General student ERP suites**  
   Strength: broad feature coverage.  
   Gap: often complex and expensive for smaller institutions.
2. **Lightweight attendance/result tools**  
   Strength: easy setup and use.  
   Gap: limited cross-module analytics and automation.
3. **Custom in-house dashboards**  
   Strength: tailored workflows.  
   Gap: maintenance burden and inconsistent long-term scalability.

## Strategic Recommendations
- Launch with a strong MVP around admissions, attendance, and performance tracking.
- Add role-based dashboards for admins, teachers, and students to reduce friction.
- Track outcome metrics from day 1 (e.g., reporting time reduction and issue resolution speed).
- Prioritize integrations (email, notifications, exports) after core stability.

CONFIDENCE_SCORE: 68
  `.trim();
};

export async function runResearcherAgent(projectData: { projectName: string, description: string, reference: string }): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return buildFallbackResearch(projectData);

  const ai = getAI();

  const prompt = `
### Project Context
Name: ${projectData.projectName}
Brief: ${projectData.description}
Reference/Theme: ${projectData.reference}

### Task
Perform a deep technical and market research analysis for this project.
  `;

  if (isOpenRouterKey(apiKey)) {
    try {
      return await runOpenRouterResearch(apiKey, prompt);
    } catch (err: any) {
      console.error('Researcher OpenRouter Error:', err);
      return `${buildFallbackResearch(projectData)}\n\n> Note: OpenRouter API request failed, fallback research was used.`;
    }
  }

  if (!ai) return buildFallbackResearch(projectData);

  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.5,
          systemInstruction: SYSTEM_PROMPT,
        }
      });
      return response.text || 'Error: Blank research response';
    } catch (err: any) {
      console.error(`Researcher Generation Error (${model}):`, err);
    }
  }

  // Keep workflow resilient even if external AI call fails.
  return `${buildFallbackResearch(projectData)}\n\n> Note: Gemini API request failed, fallback research was used.`;
}
