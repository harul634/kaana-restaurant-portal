import Anthropic from '@anthropic-ai/sdk';

export async function POST(request) {
  try {
    const { fileData, fileType } = await request.json();

    if (!fileData) {
      return Response.json({ success: false, message: 'No file data provided' });
    }

    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // Determine content type based on file type
    let contentBlock;
    if (fileType === 'application/pdf') {
      contentBlock = {
        type: 'document',
        source: {
          type: 'base64',
          media_type: 'application/pdf',
          data: fileData,
        },
      };
    } else {
      // Image files
      const mediaType = fileType.startsWith('image/') ? fileType : 'image/jpeg';
      contentBlock = {
        type: 'image',
        source: {
          type: 'base64',
          media_type: mediaType,
          data: fileData,
        },
      };
    }

    console.log('Sending request to Claude API...');

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            contentBlock,
            {
              type: 'text',
              text: `Extract all menu items from this menu. Return ONLY a JSON array, no other text.

Each item should have:
- itemName: the name of the dish
- category: the category (Appetizers, Entrees, Desserts, Beverages, etc.)
- price: the price with $ symbol
- description: brief description (empty string if none)

Return ONLY this format (no markdown, no backticks, no explanation):
[{"itemName":"Coffee","category":"Beverages","price":"$5","description":"Freshly brewed"},{"itemName":"Burger","category":"Entrees","price":"$12","description":"Beef burger"}]`
            }
          ],
        },
      ],
    });

    const responseText = message.content[0].text;
    console.log('\n=== RAW API RESPONSE ===');
    console.log(responseText);
    console.log('=== END RAW RESPONSE ===\n');

    if (!responseText || responseText.trim().length === 0) {
      throw new Error('Empty response from Claude API');
    }

    // Aggressive cleaning
    let cleanJson = responseText;

    // Remove all markdown code blocks
    cleanJson = cleanJson.replace(/\`\`\`json/gi, '');
    cleanJson = cleanJson.replace(/\`\`\`/g, '');

    // Remove any text before the first [
    const firstBracket = cleanJson.indexOf('[');
    if (firstBracket === -1) {
      console.error('No opening bracket found in response');
      throw new Error('Invalid response format - no array found');
    }

    // Remove any text after the last ]
    const lastBracket = cleanJson.lastIndexOf(']');
    if (lastBracket === -1) {
      console.error('No closing bracket found in response');
      throw new Error('Invalid response format - no closing bracket');
    }

    cleanJson = cleanJson.substring(firstBracket, lastBracket + 1);
    cleanJson = cleanJson.trim();

    console.log('\n=== CLEANED JSON ===');
    console.log(cleanJson);
    console.log('=== END CLEANED ===\n');

    if (cleanJson.length === 0 || cleanJson === '[]') {
      throw new Error('Empty menu data extracted');
    }

    // Parse JSON
    let parsed;
    try {
      parsed = JSON.parse(cleanJson);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Attempted to parse:', cleanJson);
      throw new Error('Failed to parse menu data: ' + parseError.message);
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
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('=== END ERROR ===\n');

    return Response.json({
      success: false,
      message: error.message || 'Failed to extract menu',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}
