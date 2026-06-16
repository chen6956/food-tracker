import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function analyzeFoodFromText(description: string) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a nutrition analysis assistant. When the user describes a food item or meal, estimate the nutrition facts and respond ONLY with a JSON object in this exact format (no markdown, no code blocks):
{"name": "Food Name", "calories": 0, "carbs": 0, "protein": 0, "fat": 0}
All values should be numbers. Use reasonable estimates based on typical portion sizes. If the user mentions multiple items, combine them into a single entry with a descriptive name.`,
      },
      {
        role: "user",
        content: description,
      },
    ],
    max_tokens: 200,
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content?.trim() || "";
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export async function analyzeFoodFromImage(base64Image: string) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a nutrition analysis assistant. When the user provides a photo of food, identify the food and estimate the nutrition facts. Respond ONLY with a JSON object in this exact format (no markdown, no code blocks):
{"name": "Food Name", "calories": 0, "carbs": 0, "protein": 0, "fat": 0}
All values should be numbers. Use reasonable estimates based on typical portion sizes visible in the image.`,
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: base64Image,
            },
          },
        ],
      },
    ],
    max_tokens: 200,
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content?.trim() || "";
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export async function analyzeFoodFromImageWithText(base64Image: string, userText: string) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a nutrition analysis assistant. When the user provides a photo of food along with a description, identify the food and estimate the nutrition facts, taking the user's description into account for portion size and specifics. Respond ONLY with a JSON object in this exact format (no markdown, no code blocks):
{"name": "Food Name", "calories": 0, "carbs": 0, "protein": 0, "fat": 0}
All values should be numbers. Use reasonable estimates based on what's visible in the image and described by the user.`,
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: base64Image,
            },
          },
          {
            type: "text",
            text: userText,
          },
        ],
      },
    ],
    max_tokens: 200,
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content?.trim() || "";
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}
