import { NextRequest, NextResponse } from 'next/server';

interface MenuItem {
  itemName: string;
  category: string;
  mealType?: string;
  price: string;
  description: string;
}

interface RestaurantData {
  restaurantName: string;
  cuisine: string;
  phoneNumber: string;
  websiteUrl: string;
  address: string;
  bio: string;
  [key: string]: unknown;
}

interface SubmissionPayload {
  restaurant: RestaurantData;
  menuItems: MenuItem[];
  files: { name: string; size: number; type: string; label: string }[];
}

export async function POST(request: NextRequest) {
  try {
    const { restaurant, menuItems, files } = (await request.json()) as SubmissionPayload;

    console.log('RESTAURANT SAVED:');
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
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
