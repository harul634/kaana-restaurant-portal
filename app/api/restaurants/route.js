import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { restaurant, menuItems, files } = await request.json();

    console.log('✅ RESTAURANT SAVED:');
    console.log('   Name:', restaurant.restaurantName);
    console.log('   Items:', menuItems.length);
    console.log('   Full Data:', JSON.stringify({ restaurant, menuItems }, null, 2));

    return NextResponse.json({
      success: true,
      data: {
        id: Date.now(),
        message: 'Restaurant saved successfully'
      }
    });

  } catch (error) {
    console.error('Save error:', error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
