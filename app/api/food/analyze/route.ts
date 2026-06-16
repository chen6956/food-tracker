import { NextRequest, NextResponse } from "next/server";
import { analyzeFoodFromText, analyzeFoodFromImage, analyzeFoodFromImageWithText } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, content, text } = body;

    if (!type || !content) {
      return NextResponse.json(
        { error: "Missing type or content" },
        { status: 400 }
      );
    }

    let result;

    if (type === "text") {
      result = await analyzeFoodFromText(content);
    } else if (type === "image") {
      result = await analyzeFoodFromImage(content);
    } else if (type === "image_with_text") {
      if (!text) {
        return NextResponse.json(
          { error: "Missing text for image_with_text type" },
          { status: 400 }
        );
      }
      result = await analyzeFoodFromImageWithText(content, text);
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    if (!result) {
      return NextResponse.json(
        { error: "Could not analyze the food. Please try again." },
        { status: 422 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error analyzing food:", error);
    return NextResponse.json(
      { error: "Failed to analyze food" },
      { status: 500 }
    );
  }
}
