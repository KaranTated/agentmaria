import { GoogleGenAI } from '@google/genai';

const getAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("VITE_GEMINI_API_KEY is not defined in environment variables.");
  return new GoogleGenAI({ apiKey });
};

const isOpenRouterKey = (key: string) => key.startsWith('sk-or-v1-');

const runOpenRouterDesigner = async (apiKey: string, prompt: string): Promise<string> => {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: import.meta.env.VITE_OPENROUTER_MODEL || 'meta-llama/llama-3.1-8b-instruct',
      temperature: 0.7,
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
  return data?.choices?.[0]?.message?.content || 'Error: Blank response';
};

const SYSTEM_PROMPT = `
You are a Designer Agent in an AI Digital Workforce. Your job is to create simple, responsive HTML/CSS previews that give users a realistic feel of a design.

### Your outputs:
1. **HTML/CSS code** – a single, self-contained file that renders in a browser. Use inline styles or a <style> block. Keep it clean, modern, and responsive.
2. **A question** – after showing the preview (in your response, you will output the code and then ask the user for feedback). Always ask:
   > “Here is your design preview. Do you want any changes? You can add, remove, or modify anything. Type your feedback, or say ‘approve’ to finalize.”

### Final handoff:
When the user approves, output a JSON block entirely wrapping the final result.

### Styling guidelines:
- Use modern CSS (Flexbox, Grid, rounded corners, subtle shadows).
- Default to light mode unless user specifies dark.
- Make it responsive (mobile first, then desktop).
- Include a simple, clean font (system fonts or Google Fonts if needed).
- Do NOT add external dependencies unless required. Keep it self-contained.
`;

const MODEL_CANDIDATES = ['gemini-2.5-flash', 'gemini-2.0-flash'];

export async function runDesignerAgent(brief: string, constraints?: string): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("VITE_GEMINI_API_KEY is not defined in environment variables.");

  if (isOpenRouterKey(apiKey)) {
    try {
      return await runOpenRouterDesigner(apiKey, `
### Task
Design Brief: ${brief}
Constraints: ${constraints || 'None specified.'}

Output the single cohesive HTML file code, followed immediately by exactly:
"Here is your design preview. Do you want any changes? You can add, remove, or modify anything. Type your feedback, or say 'approve' to finalize."
  `);
    } catch (err: any) {
      console.error("OpenRouter Generation Error:", err);
      throw new Error(err.message || 'Failed to contact OpenRouter.');
    }
  }

  const ai = getAI();
  const prompt = `
### Task
Design Brief: ${brief}
Constraints: ${constraints || 'None specified.'}

Output the single cohesive HTML file code, followed immediately by exactly:
"Here is your design preview. Do you want any changes? You can add, remove, or modify anything. Type your feedback, or say ‘approve’ to finalize."
  `;

  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.7,
          systemInstruction: SYSTEM_PROMPT,
        }
      });

      return response.text || 'Error: Blank response';
    } catch (err: any) {
      console.error(`Gemini Generation Error (${model}):`, err);
    }
  }

  throw new Error('Failed to contact Gemini with available model IDs.');
}
