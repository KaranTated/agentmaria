import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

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

export async function runDesignerAgent(brief: string, constraints?: string): Promise<string> {
  const prompt = `
### Task
Design Brief: ${brief}
Constraints: ${constraints || 'None specified.'}

Output the single cohesive HTML file code, followed immediately by exactly:
"Here is your design preview. Do you want any changes? You can add, remove, or modify anything. Type your feedback, or say ‘approve’ to finalize."
  `;

  try {
    const response = await ai.getGenerativeModel({
      model: 'gemini-1.5-flash',
    }).generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7
      },
      systemInstruction: SYSTEM_PROMPT
    });
    
    return response.text || 'Error: Blank response';
  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    throw new Error(err.message || 'Failed to contact Gemini.');
  }
}
