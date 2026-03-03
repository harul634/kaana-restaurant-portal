import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest } from 'next/server';

interface ExtractMenuPayload {
  fileData: string;
  fileType: string;
}

interface ExtractedMenuItem {
  itemName: string;
  category: string;
  price: string;
  description: string;
}

export async function POST(request: NextRequest) {
  try {
    const { fileData, fileType } = (await request.json()) as ExtractMenuPayload;

    if (!fileData) {
      return Response.json({ success: false, message: 'No file data provided' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const mimeType = fileType || 'image/jpeg';

    const imagePart = {
      inlineData: {
        data: fileData,
        mimeType,
      },
    };

    const prompt = `Extract all menu items from this menu. Return ONLY a JSON array, no other text.

Each item should have:
- itemName: the name of the dish
- category: the category (Appetizers, Entrees, Desserts, Beverages, etc.)
- price: the price with $ symbol
- description: brief description (empty string if none)

Return ONLY this format (no markdown, no backticks, no explanation):
[{"itemName":"Coffee","category":"Beverages","price":"$5","description":"Freshly brewed"},{"itemName":"Burger","category":"Entrees","price":"$12","description":"Beef burger"}]`;

    console.log('Sending request to Gemini API...');

    const result = await model.generateContent([prompt, imagePart]);
    const response = result.response;
    const responseText = response.text();

    console.log('\n=== RAW API RESPONSE ===');
    console.log(responseText);
    console.log('=== END RAW RESPONSE ===\n');

    if (!responseText || responseText.trim().length === 0) {
      throw new Error('Empty response from Gemini API');
    }

    let cleanJson = responseText;
    cleanJson = cleanJson.replace(/```json/gi, '');
    cleanJson = cleanJson.replace(/```/g, '');

    const firstBracket = cleanJson.indexOf('[');
    if (firstBracket === -1) {
      console.error('No opening bracket found in response');
      throw new Error('Invalid response format - no array found');
    }

    const lastBracket = cleanJson.lastIndexOf(']');
    if (lastBracket === -1) {
      console.error('No closing bracket found in response');
      throw new Error('Invalid response format - no closing bracket');
    }

    cleanJson = cleanJson.substring(firstBracket, lastBracket + 1).trim();

    console.log('\n=== CLEANED JSON ===');
    console.log(cleanJson);
    console.log('=== END CLEANED ===\n');

    if (cleanJson.length === 0 || cleanJson === '[]') {
      throw new Error('Empty menu data extracted');
    }

    let parsed: ExtractedMenuItem[];
    try {
      parsed = JSON.parse(cleanJson) as ExtractedMenuItem[];
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Attempted to parse:', cleanJson);
      const msg = parseError instanceof Error ? parseError.message : 'Unknown parse error';
      throw new Error('Failed to parse menu data: ' + msg);
    }

    if (!Array.isArray(parsed)) {
      throw new Error('Response is not an array');
    }

    if (parsed.length === 0) {
      throw new Error('No menu items found in the image');
    }

    console.log('Successfully extracted', parsed.length, 'menu items');

    return Response.json({
      success: true,
      menuItems: parsed,
    });

  } catch (error) {
    console.error('\n=== EXTRACTION ERROR ===');
    if (error instanceof Error) {
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      console.error('Stack trace:', error.stack);
    }
    console.error('=== END ERROR ===\n');

    const message = error instanceof Error ? error.message : 'Failed to extract menu';
    return Response.json({
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
