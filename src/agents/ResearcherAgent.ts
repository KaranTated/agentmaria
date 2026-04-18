import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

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

export async function runResearcherAgent(projectData: { projectName: string, description: string, reference: string }): Promise<string> {
  const prompt = `
### Project Context
Name: ${projectData.projectName}
Brief: ${projectData.description}
Reference/Theme: ${projectData.reference}

### Task
Perform a deep technical and market research analysis for this project.
  `;

  try {
    const response = await ai.getGenerativeModel({
      model: 'gemini-1.5-flash',
    }).generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.5
      },
      systemInstruction: SYSTEM_PROMPT
    });
    
    return response.text || 'Error: Blank research response';
  } catch (err: any) {
    console.error("Researcher Generation Error:", err);
    throw new Error(err.message || 'Failed to contact Gemini Research Service.');
  }
}
