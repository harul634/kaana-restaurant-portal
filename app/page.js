'use client';

import React, { useState, useEffect } from 'react';

export default function KaanaRestaurantPortal() {
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  
  const [formData, setFormData] = useState({
    restaurantName: '',
    cuisine: '',
    phoneNumber: '',
    websiteUrl: '',
    facebook: '',
    instagram: '',
    tiktok: '',
    twitter: '',
    address: '',
    bio: '',
    atmosphere: '',
    vibe: '',
    theme: '',
    story: '',
    operatingHours: {
      monday: { open: '09:00', close: '17:00', closed: false },
      tuesday: { open: '09:00', close: '17:00', closed: false },
      wednesday: { open: '09:00', close: '17:00', closed: false },
      thursday: { open: '09:00', close: '17:00', closed: false },
      friday: { open: '09:00', close: '17:00', closed: false },
      saturday: { open: '09:00', close: '17:00', closed: false },
      sunday: { open: '09:00', close: '17:00', closed: false }
    },
    happyHourTimes: '',
    dailySpecials: '',
    topItem1: '',
    topItem2: '',
    topItem3: '',
    amenities: []
  });
  
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedMealTypes, setSelectedMealTypes] = useState([]);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const availableAmenities = [
    { id: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
    { id: 'vegan', label: 'Vegan', icon: '🥬' },
    { id: 'vegetarian', label: 'Vegetarian', icon: '🥗' },
    { id: 'halal', label: 'Halal', icon: '🥩' },
    { id: 'kids-menu', label: 'Kids Menu', icon: '👶' },
    { id: 'restroom', label: 'Restroom', icon: '🚻' },
    { id: 'free-parking', label: 'Free Parking', icon: '🅿️' },
    { id: 'paid-parking', label: 'Paid Parking', icon: '💳' },
    { id: 'wheelchair', label: 'Accessible', icon: '♿' },
    { id: 'outdoor-seating', label: 'Outdoor', icon: '🌳' },
    { id: 'wifi', label: 'WiFi', icon: '📶' },
    { id: 'takeout', label: 'Takeout', icon: '🥡' },
    { id: 'catering', label: 'Catering', icon: '🍱' },
    { id: 'pet-friendly', label: 'Pet Friendly', icon: '🐕' }
  ];

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const groupedItems = menuItems.reduce((acc, item) => {
    const category = item.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {});
  
  const categories = Object.keys(groupedItems);
  const mealTypes = [...new Set(menuItems.map(item => item.mealType || 'General'))];

  useEffect(() => {
    if (categories.length > 0 && selectedCategories.length === 0) {
      setSelectedCategories([categories[0]]);
    }
  }, [menuItems.length]);

  useEffect(() => {
    if (mealTypes.length > 0 && selectedMealTypes.length === 0 && currentPage === 2) {
      setSelectedMealTypes([mealTypes[0]]);
    }
  }, [currentPage, menuItems.length]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleHoursChange = (day, field, value) => {
    setFormData(prev => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [day]: {
          ...prev.operatingHours[day],
          [field]: value
        }
      }
    }));
  };

  const toggleDayClosed = (day) => {
    setFormData(prev => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [day]: {
          ...prev.operatingHours[day],
          closed: !prev.operatingHours[day].closed
        }
      }
    }));
  };

  const toggleAmenity = (amenityId) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(id => id !== amenityId)
        : [...prev.amenities, amenityId]
    }));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = files.map(file => ({
      file: file,
      label: '',
      id: Date.now() + Math.random()
    }));
    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const updateFileLabel = (fileId, label) => {
    setUploadedFiles(prev => prev.map(f => 
      f.id === fileId ? { ...f, label } : f
    ));
  };

  const extractMenuFromFile = async (fileObj) => {
    const file = fileObj.file;
    const mealType = fileObj.label || 'General';

    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/extract-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileData: base64Data, fileType: file.type })
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Extraction failed');
      }

      return (data.menuItems || []).map(item => ({ ...item, mealType }));
    } catch (error) {
      console.error('Extraction error:', error);
      throw error;
    }
  };

  const extractAllMenus = async () => {
    setIsExtracting(true);
    try {
      const allItems = [];
      for (const fileObj of uploadedFiles) {
        const items = await extractMenuFromFile(fileObj);
        allItems.push(...items);
      }
      setMenuItems(allItems);
      setCurrentPage(2);
    } catch (error) {
      alert('❌ Failed to extract menu. Please try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (uploadedFiles.length === 0) {
      alert('⚠️ Please upload at least one menu');
      return;
    }

    const unlabeled = uploadedFiles.filter(f => !f.label);
    if (unlabeled.length > 0) {
      alert('⚠️ Please label all menus');
      return;
    }

    await extractAllMenus();
  };

  const updateMenuItem = (index, field, value) => {
    const filteredItems = menuItems.filter(item => {
      const categoryMatch = selectedCategories.includes(item.category || 'Uncategorized');
      const mealTypeMatch = selectedMealTypes.length === 0 || selectedMealTypes.includes(item.mealType || 'General');
      return categoryMatch && mealTypeMatch;
    });
    const itemToUpdate = filteredItems[index];
    const actualIndex = menuItems.indexOf(itemToUpdate);
    
    setMenuItems(prev => {
      const updated = [...prev];
      updated[actualIndex] = { ...updated[actualIndex], [field]: value };
      return updated;
    });
  };

  const deleteMenuItem = (index) => {
    if (confirm('Delete this item?')) {
      const filteredItems = menuItems.filter(item => {
        const categoryMatch = selectedCategories.includes(item.category || 'Uncategorized');
        const mealTypeMatch = selectedMealTypes.length === 0 || selectedMealTypes.includes(item.mealType || 'General');
        return categoryMatch && mealTypeMatch;
      });
      const itemToDelete = filteredItems[index];
      const actualIndex = menuItems.indexOf(itemToDelete);
      
      setMenuItems(prev => prev.filter((_, i) => i !== actualIndex));
    }
  };

  const addNewMenuItem = () => {
    setMenuItems(prev => [...prev, {
      itemName: '',
      category: selectedCategories[0] || 'Uncategorized',
      mealType: selectedMealTypes[0] || 'General',
      price: '',
      description: ''
    }]);
  };

  const handleFinalSubmit = async () => {
    if (menuItems.length === 0) {
      alert('⚠️ Please add at least one menu item');
      return;
    }

    setIsSaving(true);
    try {
      const submissionData = {
        restaurant: formData,
        files: uploadedFiles.map(f => ({
          name: f.file.name,
          size: f.file.size,
          type: f.file.type,
          label: f.label
        })),
        menuItems: menuItems
      };

      const response = await fetch('/api/restaurants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData)
      });

      const result = await response.json();

      if (result.success) {
        alert('🎉 Welcome to Ka\'ana!');
        window.location.reload();
      } else {
        alert('❌ Failed: ' + result.message);
      }
    } catch (error) {
      alert('❌ Error connecting to server');
    } finally {
      setIsSaving(false);
    }
  };

  const goBackToForm = () => {
    if (confirm('Go back? Menu data will be lost.')) {
      setCurrentPage(1);
      setMenuItems([]);
      setSelectedCategories([]);
      setSelectedMealTypes([]);
    }
  };

  const itemsInSelectedCategory = menuItems.filter(item => {
    const categoryMatch = selectedCategories.includes(item.category || 'Uncategorized');
    const mealTypeMatch = selectedMealTypes.length === 0 || selectedMealTypes.includes(item.mealType || 'General');
    return categoryMatch && mealTypeMatch;
  });

  // Render Page 1 or Page 2
  return currentPage === 1 ? renderFormPage() : renderMenuReviewPage();

  // PAGE 1: FORM
  function renderFormPage() {
    return (
      <div style={{ minHeight: '100vh', background: '#F5F5F5', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        <header style={{ background: 'white', borderBottom: '1px solid #E5E7EB', padding: '1rem 1.5rem' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {!logoError ? (
              <img 
                src="/kaana-logo.png" 
                alt="Ka'ana Logo" 
                style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                onError={() => setLogoError(true)}
              />
            ) : (
              <div style={{ width: '40px', height: '40px', background: '#EA580C', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🌿</div>
            )}
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000' }}>Kaana</div>
              <div style={{ fontSize: '0.8125rem', color: '#6B7280' }}>Bringing People Together Over Food</div>
            </div>
          </div>
        </header>

        <main style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem 1rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#000', marginBottom: '1rem' }}>Join Ka'ana</h1>
            <p style={{ fontSize: '1rem', color: '#6B7280' }}>Share your menu with Hawaii's food lovers. Quick signup for restaurants, food trucks & vendors.</p>
          </div>

          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {renderBasicInfo()}
            {renderAtmosphere()}
            {renderOperatingHours()}
            {renderSpecials()}
            {renderAmenities()}
            {renderMenuUpload()}
            {renderSubmitButton()}
          </form>

          <footer style={{ marginTop: '3rem', textAlign: 'center', fontSize: '0.875rem', color: '#6B7280' }}>
            Questions? <a href="mailto:partners@kaana.app" style={{ color: '#3B82F6', fontWeight: '600' }}>partners@kaana.app</a>
          </footer>
        </main>
      </div>
    );
  }

  function renderBasicInfo() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span>📍</span> Restaurant Information
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Restaurant Name *</label>
            <input type="text" name="restaurantName" value={formData.restaurantName} onChange={handleInputChange} required placeholder="e.g., Mama's Fish House"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Cuisine Type *</label>
              <input type="text" name="cuisine" value={formData.cuisine} onChange={handleInputChange} required placeholder="e.g., Hawaiian Regional"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
                onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Phone Number</label>
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} placeholder="(808) 555-0123"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
                onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Website</label>
            <input type="url" name="websiteUrl" value={formData.websiteUrl} onChange={handleInputChange} placeholder="https://yourrestaurant.com"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.75rem' }}>Social Media</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2" style={{ flexShrink: 0 }}>
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <input type="text" name="facebook" value={formData.facebook} onChange={handleInputChange} placeholder="Facebook URL or @username"
                  style={{ flex: 1, padding: '0.625rem 0.875rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '0.9375rem' }}
                  onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="url(#instagram-gradient)" style={{ flexShrink: 0 }}>
                  <defs>
                    <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" style={{ stopColor: '#FD5', stopOpacity: 1 }} />
                      <stop offset="50%" style={{ stopColor: '#FF543E', stopOpacity: 1 }} />
                      <stop offset="100%" style={{ stopColor: '#C837AB', stopOpacity: 1 }} />
                    </linearGradient>
                  </defs>
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <input type="text" name="instagram" value={formData.instagram} onChange={handleInputChange} placeholder="Instagram @username"
                  style={{ flex: 1, padding: '0.625rem 0.875rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '0.9375rem' }}
                  onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#000000" style={{ flexShrink: 0 }}>
                  <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                </svg>
                <input type="text" name="tiktok" value={formData.tiktok} onChange={handleInputChange} placeholder="TikTok @username"
                  style={{ flex: 1, padding: '0.625rem 0.875rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '0.9375rem' }}
                  onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#000000" style={{ flexShrink: 0 }}>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                <input type="text" name="twitter" value={formData.twitter} onChange={handleInputChange} placeholder="Twitter/X @username"
                  style={{ flex: 1, padding: '0.625rem 0.875rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '0.9375rem' }}
                  onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
              </div>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Address *</label>
            <input type="text" name="address" value={formData.address} onChange={handleInputChange} required placeholder="123 Main St, Maui, HI 96753"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Restaurant Bio *
            </label>
            <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '0.5rem', lineHeight: '1.4' }}>
              This bio will appear on your restaurant's profile page. Share your story, cuisine style, and what makes you special.
            </p>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              required
              rows={4}
              placeholder="Tell us about your restaurant..."
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem', outline: 'none', resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.5' }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
              onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
            />
          </div>
        </div>
      </section>
    );
  }

  function renderAtmosphere() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span>✨</span> Atmosphere (Optional)
        </h2>
        <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '1.5rem', lineHeight: '1.4' }}>
          Help diners understand the vibe and feel of your restaurant. These details appear in your restaurant profile.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
          {['atmosphere', 'vibe', 'theme'].map(field => (
            <div key={field}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem', textTransform: 'capitalize' }}>{field}</label>
              <input type="text" name={field} value={formData[field]} onChange={handleInputChange} 
                placeholder={field === 'atmosphere' ? 'Cozy, casual' : field === 'vibe' ? 'Family-friendly' : 'Hawaiian fusion'}
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
                onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
            </div>
          ))}
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Your Story</label>
          <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '0.5rem', lineHeight: '1.4' }}>
            Share the history and unique story behind your restaurant. This helps diners connect with your brand.
          </p>
          <textarea name="story" value={formData.story} onChange={handleInputChange} rows={3} placeholder="Share your restaurant's story..."
            style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem', resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.5' }}
            onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
        </div>
      </section>
    );
  }

  function renderOperatingHours() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span>🕐</span> Operating Hours
        </h2>
        <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '1.5rem', lineHeight: '1.4' }}>
          Set your regular operating hours. Diners will see these times on your profile and in search results.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '0.75rem' }}>
          {daysOfWeek.map((day, idx) => (
            <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: '#FAFAFA', borderRadius: '8px' }}>
              <input type="checkbox" checked={!formData.operatingHours[day].closed} onChange={() => toggleDayClosed(day)}
                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#3B82F6', flexShrink: 0 }} />
              <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', minWidth: '35px' }}>{dayLabels[idx]}</span>
              {!formData.operatingHours[day].closed ? (
                <div style={{ display: 'flex', gap: '0.375rem', flex: 1, alignItems: 'center' }}>
                  <input type="time" value={formData.operatingHours[day].open} onChange={(e) => handleHoursChange(day, 'open', e.target.value)}
                    style={{ flex: 1, padding: '0.375rem 0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.8125rem', minWidth: '80px' }} />
                  <span style={{ color: '#9CA3AF', fontSize: '0.75rem' }}>–</span>
                  <input type="time" value={formData.operatingHours[day].close} onChange={(e) => handleHoursChange(day, 'close', e.target.value)}
                    style={{ flex: 1, padding: '0.375rem 0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.8125rem', minWidth: '80px' }} />
                </div>
              ) : <span style={{ flex: 1, fontSize: '0.8125rem', color: '#9CA3AF', fontStyle: 'italic' }}>Closed</span>}
            </div>
          ))}
        </div>
      </section>
    );
  }

  function renderSpecials() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span>🎉</span> Specials & Top Items (Optional)
        </h2>
        <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '1.5rem', lineHeight: '1.4' }}>
          Highlight your happy hours, daily specials, and signature dishes. These appear prominently on your profile to attract diners.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Happy Hour</label>
            <input type="text" name="happyHourTimes" value={formData.happyHourTimes} onChange={handleInputChange} placeholder="Mon-Fri 3-6 PM"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Daily Specials</label>
            <input type="text" name="dailySpecials" value={formData.dailySpecials} onChange={handleInputChange} placeholder="Taco Tuesday, Fish Friday"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
          </div>
        </div>
        <div style={{ marginTop: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.75rem' }}>Top 3 Signature Items</label>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '0.75rem' }}>
            {[1, 2, 3].map(num => (
              <input key={num} type="text" name={`topItem${num}`} value={formData[`topItem${num}`]} onChange={handleInputChange} placeholder={`Signature Item #${num}`}
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }}
                onFocus={(e) => e.target.style.borderColor = '#3B82F6'} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  function renderAmenities() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span>🏷️</span> Amenities (Optional)
        </h2>
        <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '1.5rem', lineHeight: '1.4' }}>
          Select all amenities your restaurant offers. This helps diners filter and find restaurants that meet their needs.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: '0.75rem' }}>
          {availableAmenities.map(amenity => (
            <button key={amenity.id} type="button" onClick={() => toggleAmenity(amenity.id)}
              style={{
                padding: '0.75rem 0.875rem',
                background: formData.amenities.includes(amenity.id) ? '#EFF6FF' : 'white',
                color: '#374151',
                border: `2px solid ${formData.amenities.includes(amenity.id) ? '#3B82F6' : '#E5E7EB'}`,
                borderRadius: '9999px',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                whiteSpace: 'nowrap'
              }}>
              <span style={{ fontSize: '1rem' }}>{amenity.icon}</span>
              <span>{amenity.label}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  function renderMenuUpload() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span></span> Menu Upload
        </h2>
        <p style={{ fontSize: '0.8125rem', color: '#78716C', marginBottom: '1.5rem', lineHeight: '1.4' }}>
          Upload photos or PDFs of your menu. Our AI will automatically extract all items, prices, and descriptions for you to review.
        </p>
        <div style={{ border: '2px dashed #D1D5DB', borderRadius: '12px', padding: '3rem 2rem', textAlign: 'center', background: '#FAFAFA', cursor: 'pointer' }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3B82F6'; e.currentTarget.style.background = '#EFF6FF'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#D1D5DB'; e.currentTarget.style.background = '#FAFAFA'; }}>
          <input type="file" accept="image/*,.pdf" onChange={handleFileUpload} multiple style={{ display: 'none' }} id="menu-upload" />
          <label htmlFor="menu-upload" style={{ cursor: 'pointer', display: 'block' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📤</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>Upload Menu Photos or PDFs</div>
            <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.75rem' }}>Multiple files supported</div>
            <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#DBEAFE', borderRadius: '9999px', fontSize: '0.875rem', color: '#1E40AF', fontWeight: '600' }}>
               AI extracts items automatically
            </div>
          </label>
        </div>
        {uploadedFiles.map(fileObj => (
          <div key={fileObj.id} style={{ marginTop: '1rem', padding: '1rem', background: '#FAFAFA', border: '1px solid #E5E7EB', borderRadius: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.9375rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileObj.file.name}</div>
                <div style={{ fontSize: '0.8125rem', color: '#6B7280', marginTop: '0.25rem' }}>{(fileObj.file.size / 1024).toFixed(1)} KB</div>
              </div>
              <button type="button" onClick={() => removeFile(fileObj.id)}
                style={{ padding: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', color: '#DC2626', marginLeft: '1rem' }}>✕</button>
            </div>
            <select value={fileObj.label} onChange={(e) => updateFileLabel(fileObj.id, e.target.value)}
              style={{ width: '100%', padding: '0.75rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '0.9375rem', background: 'white', cursor: 'pointer' }}>
              <option value="">Select menu type...</option>
              <option value="All Day">All Day Menu</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Drinks">Drinks</option>
            </select>
          </div>
        ))}
      </section>
    );
  }

  function renderSubmitButton() {
    return (
      <button type="submit" disabled={isExtracting}
        style={{
          width: '100%',
          padding: '1rem',
          background: isExtracting ? '#D1D5DB' : '#EA580C',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1.0625rem',
          fontWeight: '700',
          cursor: isExtracting ? 'not-allowed' : 'pointer',
          minHeight: '56px'
        }}
        onMouseEnter={(e) => { if (!isExtracting) e.target.style.background = '#C2410C'; }}
        onMouseLeave={(e) => { if (!isExtracting) e.target.style.background = '#EA580C'; }}>
        {isExtracting ? '⏳ Extracting Menu...' : ' Continue to Review'}
      </button>
    );
  }

  // PAGE 2: MENU REVIEW
  function renderMenuReviewPage() {
    return (
      <div style={{ minHeight: '100vh', background: '#F5F5F5', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        <header style={{ background: 'white', borderBottom: '1px solid #E5E7EB', padding: '1rem 1.5rem' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {!logoError ? (
                <img src="/kaana-logo.png" alt="Ka'ana Logo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} onError={() => setLogoError(true)} />
              ) : (
                <div style={{ width: '40px', height: '40px', background: '#EA580C', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🌿</div>
              )}
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>Kaana</div>
                <div style={{ fontSize: '0.8125rem', color: '#6B7280' }}>Menu Review</div>
              </div>
            </div>
            <button onClick={goBackToForm} style={{ padding: '0.625rem 1.25rem', background: 'white', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer' }}>
              ← Back
            </button>
          </div>
        </header>

        <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Review Menu Items</h1>
            <p style={{ fontSize: '0.9375rem', color: '#6B7280' }}>AI found {menuItems.length} items. Edit or add more below.</p>
          </div>

          {renderRestaurantInfo()}

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1fr) 320px', gap: '2rem', alignItems: 'start' }}>
            {renderMenuItemsSection()}
            {!isMobile && renderPreviewPanel()}
          </div>

          {renderActionButtons()}
        </main>
      </div>
    );
  }

  function renderRestaurantInfo() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: '700', margin: 0, color: '#EA580C' }}>Restaurant Info</h2>
          <button onClick={() => setIsEditingInfo(!isEditingInfo)}
            style={{ padding: '0.5rem 1rem', background: isEditingInfo ? '#10B981' : '#3B82F6', border: 'none', borderRadius: '6px', color: 'white', fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer' }}>
            {isEditingInfo ? '✓ Done' : '✏️ Edit'}
          </button>
        </div>
        {!isEditingInfo ? (
          <div style={{ background: '#FAFAFA', padding: '1.5rem', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: '700', color: '#6B7280', textTransform: 'uppercase', marginBottom: '0.375rem' }}>Restaurant Name</div>
              <div style={{ fontSize: '1.125rem', fontWeight: '700' }}>{formData.restaurantName}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.6875rem', fontWeight: '700', color: '#6B7280', textTransform: 'uppercase', marginBottom: '0.375rem' }}>Cuisine</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: '600' }}>{formData.cuisine}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.6875rem', fontWeight: '700', color: '#6B7280', textTransform: 'uppercase', marginBottom: '0.375rem' }}>Address</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: '600' }}>{formData.address}</div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input type="text" name="restaurantName" value={formData.restaurantName} onChange={handleInputChange} placeholder="Restaurant Name"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <input type="text" name="cuisine" value={formData.cuisine} onChange={handleInputChange} placeholder="Cuisine"
                style={{ padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }} />
              <input type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="Address"
                style={{ padding: '0.75rem 1rem', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '1rem' }} />
            </div>
          </div>
        )}
      </section>
    );
  }

  function renderMenuItemsSection() {
    return (
      <section style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '2rem', border: '1px solid #FED7AA' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1.5rem', color: '#EA580C' }}>Menu Items ({menuItems.length})</h2>
        
        {mealTypes.length > 1 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6B7280', marginBottom: '0.625rem', textTransform: 'uppercase' }}>Meal Type</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {mealTypes.map(mealType => (
                <button key={mealType} onClick={() => setSelectedMealTypes(prev => prev.includes(mealType) ? prev.filter(m => m !== mealType) : [...prev, mealType])}
                  style={{
                    padding: '0.5rem 0.875rem',
                    background: selectedMealTypes.includes(mealType) ? '#EFF6FF' : 'white',
                    color: '#374151',
                    border: `2px solid ${selectedMealTypes.includes(mealType) ? '#3B82F6' : '#E5E7EB'}`,
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}>
                  {mealType}
                </button>
              ))}
            </div>
          </div>
        )}

        {categories.length > 1 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6B7280', marginBottom: '0.625rem', textTransform: 'uppercase' }}>Category</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {categories.map(category => (
                <button key={category} onClick={() => setSelectedCategories(prev => prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category])}
                  style={{
                    padding: '0.5rem 0.875rem',
                    background: selectedCategories.includes(category) ? '#EFF6FF' : 'white',
                    color: '#374151',
                    border: `2px solid ${selectedCategories.includes(category) ? '#3B82F6' : '#E5E7EB'}`,
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}>
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        {isMobile ? renderMobileMenuItems() : renderDesktopMenuTable()}

        <button onClick={addNewMenuItem}
          style={{ width: '100%', marginTop: '1rem', padding: '0.75rem', background: 'white', border: '2px dashed #D1D5DB', borderRadius: '8px', color: '#6B7280', fontSize: '0.875rem', fontWeight: '700', cursor: 'pointer' }}>
          + Add Item
        </button>
      </section>
    );
  }

  function renderMobileMenuItems() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {itemsInSelectedCategory.map((item, index) => (
          <div key={index} style={{ background: '#FAFAFA', borderRadius: '8px', padding: '1rem', border: '1px solid #E5E7EB' }}>
            <input type="text" value={item.itemName} onChange={(e) => updateMenuItem(index, 'itemName', e.target.value)} placeholder="Item name"
              style={{ width: '100%', padding: '0.625rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '1rem', fontWeight: '600', marginBottom: '0.75rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <input type="text" value={item.category} onChange={(e) => updateMenuItem(index, 'category', e.target.value)} placeholder="Category"
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem' }} />
              <input type="text" value={item.price} onChange={(e) => updateMenuItem(index, 'price', e.target.value)} placeholder="Price"
                style={{ padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem' }} />
            </div>
            <textarea value={item.description} onChange={(e) => updateMenuItem(index, 'description', e.target.value)} placeholder="Description" rows={2}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem', marginBottom: '0.75rem', resize: 'vertical', fontFamily: 'inherit' }} />
            <button onClick={() => deleteMenuItem(index)}
              style={{ padding: '0.5rem 1rem', background: '#FEE2E2', border: 'none', borderRadius: '6px', color: '#DC2626', fontSize: '0.875rem', fontWeight: '700', cursor: 'pointer' }}>
              Delete
            </button>
          </div>
        ))}
      </div>
    );
  }

  function renderDesktopMenuTable() {
    return (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'linear-gradient(to bottom, #F9FAFB, #F3F4F6)', borderBottom: '2px solid #3B82F6' }}>
              <th style={{ padding: '1rem 0.75rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: '700', color: '#1F2937', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Item Name</th>
              <th style={{ padding: '1rem 0.75rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: '700', color: '#1F2937', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Category</th>
              <th style={{ padding: '1rem 0.75rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: '700', color: '#1F2937', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Price</th>
              <th style={{ padding: '1rem 0.75rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: '700', color: '#1F2937', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</th>
              <th style={{ padding: '1rem 0.75rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: '700', color: '#1F2937', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {itemsInSelectedCategory.map((item, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #E5E7EB' }}>
                <td style={{ padding: '0.75rem' }}>
                  <input type="text" value={item.itemName} onChange={(e) => updateMenuItem(index, 'itemName', e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem' }} />
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <input type="text" value={item.category} onChange={(e) => updateMenuItem(index, 'category', e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem' }} />
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <input type="text" value={item.price} onChange={(e) => updateMenuItem(index, 'price', e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem' }} />
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <textarea value={item.description} onChange={(e) => updateMenuItem(index, 'description', e.target.value)} rows={2}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '0.875rem', resize: 'vertical', fontFamily: 'inherit' }} />
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <button onClick={() => deleteMenuItem(index)}
                    style={{ padding: '0.5rem', background: '#FEE2E2', border: 'none', borderRadius: '6px', color: '#DC2626', fontSize: '0.875rem', fontWeight: '700', cursor: 'pointer' }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderPreviewPanel() {
    // Group items by category for preview
    const previewGrouped = itemsInSelectedCategory.reduce((acc, item) => {
      const cat = item.category || 'Uncategorized';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});

    return (
      <aside style={{ position: 'sticky', top: '2rem', background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)', borderRadius: '12px', padding: '1.5rem', border: '1px solid #FED7AA', maxHeight: 'calc(100vh - 4rem)', overflowY: 'auto', boxShadow: '0 1px 3px rgba(234, 88, 12, 0.1)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EA580C' }}>
          <span>📱</span> Preview
        </h3>
        {itemsInSelectedCategory.length === 0 ? (
          <div style={{ fontSize: '0.875rem', color: '#78716C', textAlign: 'center', padding: '2rem 0' }}>No items to preview</div>
        ) : (
          <>
            <div style={{ fontSize: '0.875rem', color: '#78716C', marginBottom: '1.5rem' }}>
              Showing {itemsInSelectedCategory.length} items
            </div>
            
            {/* Items Grouped by Category */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {Object.entries(previewGrouped).map(([category, items]) => (
                <div key={category}>
                  {/* Category Header */}
                  <div style={{ fontSize: '0.9375rem', fontWeight: '700', color: '#292524', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '2px solid #FED7AA', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {category}
                  </div>
                  
                  {/* Items in this category */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {items.map((item, idx) => (
                      <div key={idx} style={{ padding: '0.875rem', background: 'white', borderRadius: '8px', border: '1px solid #FED7AA' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.75rem', marginBottom: '0.25rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#292524' }}>{item.itemName || 'Unnamed Item'}</span>
                            {/* Meal Type Badge - Only show if NOT "All Day" */}
                            {item.mealType && item.mealType !== 'All Day' && item.mealType !== 'General' && (
                              <span style={{ display: 'inline-block', padding: '0.125rem 0.5rem', background: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA', borderRadius: '9999px', fontSize: '0.6875rem', fontWeight: '600', whiteSpace: 'nowrap' }}>
                                {item.mealType}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.875rem', fontWeight: '700', color: '#EA580C', whiteSpace: 'nowrap' }}>{item.price || '$0'}</div>
                        </div>
                        {item.description && (
                          <div style={{ fontSize: '0.8125rem', color: '#78716C', lineHeight: '1.4', marginTop: '0.5rem' }}>{item.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>
    );
  }

  function renderActionButtons() {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem', marginTop: '2rem' }}>
        <button onClick={goBackToForm}
          style={{ padding: '1rem', background: 'white', border: '1px solid #FED7AA', borderRadius: '8px', color: '#EA580C', fontSize: '1rem', fontWeight: '700', cursor: 'pointer' }}>
          ← Back to Form
        </button>
        <button onClick={handleFinalSubmit} disabled={isSaving}
          style={{
            padding: '1rem',
            background: isSaving ? '#D1D5DB' : '#EA580C',
            border: 'none',
            borderRadius: '8px',
            color: 'white',
            fontSize: '1rem',
            fontWeight: '700',
            cursor: isSaving ? 'not-allowed' : 'pointer'
          }}
          onMouseEnter={(e) => { if (!isSaving) e.target.style.background = '#C2410C'; }}
          onMouseLeave={(e) => { if (!isSaving) e.target.style.background = '#EA580C'; }}>
          {isSaving ? '💾 Saving...' : '🎉 Submit to Ka\'ana'}
        </button>
      </div>
    );
  }
}