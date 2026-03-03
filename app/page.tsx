'use client';

import React, { useState, useEffect, useRef } from 'react';

type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

interface DayHours { open: string; close: string; closed: boolean; }
type OperatingHours = Record<DayOfWeek, DayHours>;

interface FormData {
  restaurantName: string; cuisine: string; phoneNumber: string; websiteUrl: string;
  facebook: string; instagram: string; tiktok: string; twitter: string;
  address: string; bio: string; theme: string;
  operatingHours: OperatingHours;
  happyHourEnabled: boolean; happyHourDays: DayOfWeek[]; happyHourStart: string; happyHourEnd: string;
  dailySpecials: Record<DayOfWeek, string>;
  signatureDishes: string[];
  amenities: string[];
}

interface UploadedFile { file: File; label: string; id: number; }
interface Photo { file: File; preview: string; id: number; }
interface MenuItem { itemName: string; category: string; mealType?: string; price: string; description: string; }
interface Amenity { id: string; label: string; icon: string; }
interface StepDef { id: number; title: string; subtitle: string; heading: string; description: string; }

const STEPS: StepDef[] = [
  { id: 1, title: 'Restaurant Details', subtitle: 'Name, location & contact', heading: 'Restaurant Details', description: 'Tell us the basics so diners can find you.' },
  { id: 2, title: 'Story & Amenities', subtitle: 'Your brand personality', heading: 'Story & Amenities', description: 'Share your story and let diners know what you offer.' },
  { id: 3, title: 'Photo Gallery', subtitle: 'Showcase your space', heading: 'Photo Gallery', description: 'Upload photos of your restaurant, dishes, and ambiance to attract diners.' },
  { id: 4, title: 'Online Presence', subtitle: 'Website & social accounts', heading: 'Online Presence', description: 'Connect your website and social media so diners can follow along.' },
  { id: 5, title: 'Hours & Specials', subtitle: 'Schedule & promotions', heading: 'Hours & Specials', description: 'Set your operating hours and highlight any promotions.' },
  { id: 6, title: 'Menu Upload', subtitle: 'Upload for AI extraction', heading: 'Menu Upload', description: 'Upload photos or PDFs of your menu. Our AI extracts items automatically.' },
];

const AMENITIES: Amenity[] = [
  { id: 'gluten-free', label: 'Gluten-Free', icon: '🌾' }, { id: 'vegan', label: 'Vegan', icon: '🥬' },
  { id: 'vegetarian', label: 'Vegetarian', icon: '🥗' }, { id: 'halal', label: 'Halal', icon: '🥩' },
  { id: 'kids-menu', label: 'Kids Menu', icon: '👶' }, { id: 'restroom', label: 'Restroom', icon: '🚻' },
  { id: 'free-parking', label: 'Free Parking', icon: '🅿️' }, { id: 'paid-parking', label: 'Paid Parking', icon: '💳' },
  { id: 'wheelchair', label: 'Accessible', icon: '♿' }, { id: 'outdoor-seating', label: 'Outdoor', icon: '🌳' },
  { id: 'wifi', label: 'WiFi', icon: '📶' }, { id: 'takeout', label: 'Takeout', icon: '🥡' },
  { id: 'catering', label: 'Catering', icon: '🍱' }, { id: 'pet-friendly', label: 'Pet Friendly', icon: '🐕' },
];

const CUISINES = [
  'Hawaiian Regional', 'American', 'Japanese', 'Italian', 'Mexican', 'Thai',
  'Chinese', 'Korean', 'Indian', 'Vietnamese', 'Filipino', 'Mediterranean',
  'Seafood', 'Pacific Rim', 'Asian Fusion', 'Steakhouse', 'Farm-to-Table',
  'Vegan', 'Cuban', 'Peruvian',
];

const THEMES = [
  'Bar', 'Coffee Shop', 'Plate Lunch', 'Dessert', 'Bakery', 'Food Truck',
  'Pizza', 'Burger', 'Sushi', 'Noodles', 'Fish & Seafood', 'Steak',
  'Luau', 'Vegan', 'Fine Dining', 'Oceanfront Dining', 'Farm-to-Table',
  'Business Lunch', 'Grab & Go', 'Vegetarian',
];

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function TimePicker({ value, onChange, compact }: { value: string; onChange: (v: string) => void; compact?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'hour' | 'minute'>('hour');
  const [pos, setPos] = useState({ top: 0, left: 0, above: false });
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const [h24, m] = (value || '09:00').split(':').map(Number);
  const hour12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const minute = m;

  const to24 = (h12: number, min: number, p: string) => {
    const h = p === 'AM' ? (h12 === 12 ? 0 : h12) : (h12 === 12 ? 12 : h12 + 12);
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  };

  const openPicker = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      const popH = 310;
      const above = window.innerHeight - r.bottom < popH + 12;
      setPos({
        top: above ? r.top - popH - 8 : r.bottom + 8,
        left: Math.min(Math.max(r.left + r.width / 2, 124), window.innerWidth - 124),
        above,
      });
    }
    setIsOpen(true);
    setMode('hour');
  };

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setMode('hour');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const selectHour = (h: number) => { onChange(to24(h, minute, period)); setMode('minute'); };
  const selectMinute = (min: number) => { onChange(to24(hour12, min, period)); setIsOpen(false); setMode('hour'); };
  const togglePeriod = () => onChange(to24(hour12, minute, period === 'AM' ? 'PM' : 'AM'));

  const sz = 192;
  const cx = sz / 2;
  const rad = sz / 2 - 26;

  const nums = mode === 'hour'
    ? Array.from({ length: 12 }, (_, i) => i + 1)
    : Array.from({ length: 12 }, (_, i) => i * 5);
  const selected = mode === 'hour' ? hour12 : minute;
  const total = mode === 'hour' ? 12 : 60;
  const handAngle = (selected / total) * 360 - 90;

  return (
    <>
      <button ref={btnRef} type="button" onClick={openPicker}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
          background: isOpen ? '#FFF7ED' : '#FFF', border: `1.5px solid ${isOpen ? '#EA580C' : '#D6D3D1'}`,
          borderRadius: compact ? '7px' : '8px', padding: compact ? '0.25rem 0.5rem' : '0.3125rem 0.625rem',
          fontSize: compact ? '0.75rem' : '0.8125rem', fontWeight: 600, color: '#1C1917',
          fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#EA580C'; }}
        onMouseLeave={e => { if (!isOpen) e.currentTarget.style.borderColor = '#D6D3D1'; }}>
        {hour12}:{String(minute).padStart(2, '0')}
        <span style={{ color: '#EA580C', fontWeight: 700, fontSize: compact ? '0.625rem' : '0.6875rem' }}>{period}</span>
      </button>

      {isOpen && (
        <div ref={popRef} style={{
          position: 'fixed', top: pos.top, left: pos.left, transform: 'translateX(-50%)',
          zIndex: 10000, background: '#FFF', borderRadius: '16px',
          boxShadow: '0 12px 48px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          padding: '1rem 1rem 0.75rem', width: '232px',
          animation: 'fadeIn 0.15s ease-out',
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.125rem', marginBottom: '0.75rem' }}>
            <button type="button" onClick={() => setMode('hour')}
              style={{ fontSize: '1.75rem', fontWeight: 700, color: mode === 'hour' ? '#EA580C' : '#D6D3D1', background: mode === 'hour' ? '#FFF7ED' : 'transparent', border: 'none', cursor: 'pointer', padding: '0.125rem 0.5rem', borderRadius: '8px', lineHeight: 1.2, transition: 'all 0.15s' }}>
              {hour12}
            </button>
            <span style={{ fontSize: '1.75rem', fontWeight: 700, color: '#D6D3D1', lineHeight: 1.2 }}>:</span>
            <button type="button" onClick={() => setMode('minute')}
              style={{ fontSize: '1.75rem', fontWeight: 700, color: mode === 'minute' ? '#EA580C' : '#D6D3D1', background: mode === 'minute' ? '#FFF7ED' : 'transparent', border: 'none', cursor: 'pointer', padding: '0.125rem 0.5rem', borderRadius: '8px', lineHeight: 1.2, transition: 'all 0.15s' }}>
              {String(minute).padStart(2, '0')}
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginLeft: '0.5rem' }}>
              {(['AM', 'PM'] as const).map(p => (
                <button key={p} type="button" onClick={togglePeriod}
                  style={{ fontSize: '0.625rem', fontWeight: 700, padding: '0.1875rem 0.375rem', borderRadius: '4px', border: 'none', cursor: 'pointer', transition: 'all 0.15s', background: period === p ? '#EA580C' : '#F5F5F4', color: period === p ? '#FFF' : '#A8A29E' }}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div style={{ width: sz, height: sz, borderRadius: '50%', background: '#F5F0EB', position: 'relative', margin: '0 auto' }}>
            <div style={{ position: 'absolute', top: cx - 4, left: cx - 4, width: 8, height: 8, borderRadius: '50%', background: '#EA580C', zIndex: 2 }} />
            <div style={{
              position: 'absolute', top: cx - 1.5, left: cx, width: rad - 6, height: 3, background: '#EA580C',
              borderRadius: '1.5px', transformOrigin: '0 50%', transform: `rotate(${handAngle}deg)`,
              transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)', zIndex: 1,
            }} />
            {nums.map(n => {
              const angle = (n / total) * 2 * Math.PI - Math.PI / 2;
              const x = cx + rad * Math.cos(angle);
              const y = cx + rad * Math.sin(angle);
              const isSel = n === selected;
              return (
                <button key={n} type="button" onClick={() => mode === 'hour' ? selectHour(n) : selectMinute(n)}
                  style={{
                    position: 'absolute', top: y - 15, left: x - 15, width: 30, height: 30, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.8125rem', fontWeight: isSel ? 700 : 500, fontFamily: 'inherit',
                    background: isSel ? '#EA580C' : 'transparent', color: isSel ? '#FFF' : '#44403C',
                    border: 'none', cursor: 'pointer', padding: 0, zIndex: 3, transition: 'all 0.15s',
                  }}>
                  {mode === 'minute' ? String(n).padStart(2, '0') : n}
                </button>
              );
            })}
          </div>

          <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.6875rem', color: '#A8A29E', fontWeight: 500 }}>
              {mode === 'hour' ? 'Select hour' : 'Select minute'}
            </span>
          </div>
        </div>
      )}
    </>
  );
}

export default function KaanaRestaurantPortal() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [splashActive, setSplashActive] = useState(false);
  const [step, setStep] = useState(1);
  const [showReview, setShowReview] = useState(false);
  const [showFinalReview, setShowFinalReview] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [customCuisine, setCustomCuisine] = useState(false);
  const [customTheme, setCustomTheme] = useState(false);
  const [showSpecials, setShowSpecials] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    restaurantName: '', cuisine: '', phoneNumber: '', websiteUrl: '',
    facebook: '', instagram: '', tiktok: '', twitter: '',
    address: '', bio: '', theme: '',
    operatingHours: {
      monday: { open: '09:00', close: '17:00', closed: false },
      tuesday: { open: '09:00', close: '17:00', closed: false },
      wednesday: { open: '09:00', close: '17:00', closed: false },
      thursday: { open: '09:00', close: '17:00', closed: false },
      friday: { open: '09:00', close: '17:00', closed: false },
      saturday: { open: '09:00', close: '17:00', closed: false },
      sunday: { open: '09:00', close: '17:00', closed: false },
    },
    happyHourEnabled: false, happyHourDays: [], happyHourStart: '15:00', happyHourEnd: '18:00',
    dailySpecials: { monday: '', tuesday: '', wednesday: '', thursday: '', friday: '', saturday: '', sunday: '' },
    signatureDishes: [],
    amenities: [],
  });

  const [customAmenities, setCustomAmenities] = useState<string[]>([]);
  const [newAmenity, setNewAmenity] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMealTypes, setSelectedMealTypes] = useState<string[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const inp: React.CSSProperties = {
    width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #D6D3D1',
    borderRadius: '10px', fontSize: '0.9375rem', color: '#1C1917',
    background: '#FFF', outline: 'none', fontFamily: 'inherit',
  };
  const lbl: React.CSSProperties = {
    display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#44403C', marginBottom: '0.375rem',
  };
  const onF = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = '#EA580C';
    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(234,88,12,0.08)';
  };
  const onB = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = '#D6D3D1';
    e.currentTarget.style.boxShadow = 'none';
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }));
  };
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(p => ({ ...p, phoneNumber: formatPhone(e.target.value) }));
  };
  const handleHours = (day: DayOfWeek, field: 'open' | 'close', val: string) => {
    setFormData(p => ({ ...p, operatingHours: { ...p.operatingHours, [day]: { ...p.operatingHours[day], [field]: val } } }));
  };
  const toggleDay = (day: DayOfWeek) => {
    setFormData(p => ({ ...p, operatingHours: { ...p.operatingHours, [day]: { ...p.operatingHours[day], closed: !p.operatingHours[day].closed } } }));
  };
  const toggleAmenity = (id: string) => {
    setFormData(p => ({ ...p, amenities: p.amenities.includes(id) ? p.amenities.filter(a => a !== id) : [...p.amenities, id] }));
  };
  const toggleSignatureDish = (name: string) => {
    setFormData(p => {
      if (p.signatureDishes.includes(name)) return { ...p, signatureDishes: p.signatureDishes.filter(d => d !== name) };
      if (p.signatureDishes.length >= 5) { alert('Maximum 5 signature dishes allowed.'); return p; }
      return { ...p, signatureDishes: [...p.signatureDishes, name] };
    });
  };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles(p => [...p, ...files.map(f => ({ file: f, label: '', id: Date.now() + Math.random() }))]);
  };
  const removeFile = (id: number) => setUploadedFiles(p => p.filter(f => f.id !== id));
  const updateFileLabel = (id: number, label: string) => setUploadedFiles(p => p.map(f => f.id === id ? { ...f, label } : f));
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotos(p => [...p, ...files.map(f => ({ file: f, preview: URL.createObjectURL(f), id: Date.now() + Math.random() }))]);
    e.target.value = '';
  };
  const removePhoto = (id: number) => {
    setPhotos(p => { const ph = p.find(x => x.id === id); if (ph) URL.revokeObjectURL(ph.preview); return p.filter(x => x.id !== id); });
  };

  const extractMenuFromFile = async (fileObj: UploadedFile): Promise<MenuItem[]> => {
    const mealType = fileObj.label || 'General';
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(fileObj.file);
    });
    const res = await fetch('/api/extract-menu', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileData: base64Data, fileType: fileObj.file.type }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Extraction failed');
    return (data.menuItems || []).map((item: MenuItem) => ({ ...item, mealType }));
  };

  const extractAll = async () => {
    setIsExtracting(true);
    try {
      const all: MenuItem[] = [];
      for (const f of uploadedFiles) all.push(...await extractMenuFromFile(f));
      setMenuItems(all);
      setShowReview(true);
    } catch { alert('Failed to extract menu. Please try again.'); }
    finally { setIsExtracting(false); }
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return !!(formData.restaurantName && formData.cuisine && formData.address);
      case 2: return !!formData.bio;
      case 6: return uploadedFiles.length > 0 && uploadedFiles.every(f => !!f.label);
      default: return true;
    }
  };

  const handleNext = async () => { if (step === 6) await extractAll(); else setStep(s => s + 1); };
  const handleBack = () => { if (step > 1) setStep(s => s - 1); };

  const updateMenuItem = (index: number, field: keyof MenuItem, value: string) => {
    const filtered = getFilteredItems();
    const actual = menuItems.indexOf(filtered[index]);
    setMenuItems(p => { const u = [...p]; u[actual] = { ...u[actual], [field]: value }; return u; });
  };
  const deleteMenuItem = (index: number) => {
    if (!confirm('Delete this item?')) return;
    const actual = menuItems.indexOf(getFilteredItems()[index]);
    setMenuItems(p => p.filter((_, i) => i !== actual));
  };
  const addNewMenuItem = () => {
    setMenuItems(p => [...p, { itemName: '', category: selectedCategories[0] || 'Uncategorized', mealType: selectedMealTypes[0] || 'General', price: '', description: '' }]);
  };
  const handleFinalSubmit = async () => {
    if (menuItems.length === 0) { alert('Please add at least one menu item'); return; }
    setIsSaving(true);
    try {
      const res = await fetch('/api/restaurants', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurant: formData, files: uploadedFiles.map(f => ({ name: f.file.name, size: f.file.size, type: f.file.type, label: f.label })), menuItems }),
      });
      const result = await res.json();
      if (result.success) { alert("Welcome to Ka'ana!"); window.location.reload(); }
      else alert('Failed: ' + result.message);
    } catch { alert('Error connecting to server'); }
    finally { setIsSaving(false); }
  };
  const goBackToForm = () => {
    if (!confirm('Go back? Menu data will be lost.')) return;
    setShowReview(false); setShowFinalReview(false); setMenuItems([]); setSelectedCategories([]); setSelectedMealTypes([]);
  };
  const goToStep = (s: number) => {
    setShowReview(false); setShowFinalReview(false); setStep(s);
  };

  const groupedItems = menuItems.reduce<Record<string, MenuItem[]>>((a, i) => {
    const c = i.category || 'Uncategorized'; if (!a[c]) a[c] = []; a[c].push(i); return a;
  }, {});
  const categories = Object.keys(groupedItems);
  const mealTypes = [...new Set(menuItems.map(i => i.mealType || 'General'))];

  useEffect(() => { if (categories.length > 0 && selectedCategories.length === 0) setSelectedCategories([categories[0]]); }, [menuItems.length]);
  useEffect(() => { if (mealTypes.length > 0 && selectedMealTypes.length === 0 && showReview) setSelectedMealTypes([mealTypes[0]]); }, [showReview, menuItems.length]);

  const getFilteredItems = () => menuItems.filter(i => {
    const cm = selectedCategories.includes(i.category || 'Uncategorized');
    const mm = selectedMealTypes.length === 0 || selectedMealTypes.includes(i.mealType || 'General');
    return cm && mm;
  });
  const filteredItems = getFilteredItems();

  if (showWelcome || splashActive) return renderWelcome();
  if (showFinalReview) return renderFinalReview();
  if (showReview) return renderReview();

  const stepDef = STEPS[step - 1];

  return (
    <div style={{ minHeight: '100vh', background: '#EDE8E3', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? 0 : '24px' }}>
      <div style={{ display: 'flex', width: isMobile ? '100%' : 'min(1120px, calc(100vw - 48px))', minHeight: isMobile ? '100vh' : 'min(700px, calc(100vh - 48px))', borderRadius: isMobile ? 0 : '20px', overflow: 'hidden', boxShadow: isMobile ? 'none' : '0 25px 60px rgba(0,0,0,0.12)', background: '#FFF' }}>

        {!isMobile && (
          <aside style={{ width: '310px', flexShrink: 0, background: 'linear-gradient(180deg, #EA580C 0%, #9A3412 100%)', color: '#FFF', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', bottom: '-30px', left: '-30px', width: '140px', height: '140px', borderRadius: '50%', border: '24px solid rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '38%', right: '-20px', width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '55px', right: '25px', width: '28px', height: '28px', borderRadius: '6px', border: '6px solid rgba(255,255,255,0.06)', transform: 'rotate(45deg)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '28%', left: '12%', width: '44px', height: '44px', borderRadius: '50%', border: '8px solid rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '2.5rem', position: 'relative', zIndex: 1 }}>
              {!logoError ? (
                <img src="/kaana-logo.png" alt="Ka'ana" style={{ width: '42px', height: '42px', objectFit: 'contain', borderRadius: '10px' }} onError={() => setLogoError(true)} />
              ) : (
                <div style={{ width: '42px', height: '42px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.375rem', fontWeight: 700 }}>K</div>
              )}
              <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.01em' }}>Ka&apos;ana</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative', zIndex: 1 }}>
              {STEPS.map((s, i) => {
                const active = s.id === step;
                const done = s.id < step;
                const isLast = i === STEPS.length - 1;
                return (
                  <div key={s.id} style={{ display: 'flex', gap: '0.75rem', position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                      <div style={{
                        width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative', zIndex: 2,
                        background: done ? 'rgba(255,255,255,0.95)' : active ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)',
                        border: active ? '2.5px solid rgba(255,255,255,0.6)' : 'none',
                        boxShadow: active ? '0 0 0 4px rgba(255,255,255,0.12)' : 'none',
                      }}>
                        {done ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        ) : stepIcon(i)}
                      </div>
                      {!isLast && (
                        <div style={{ width: '2.5px', flex: 1, minHeight: '12px', borderRadius: '2px', background: done ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.1)' }} />
                      )}
                    </div>
                    <div onClick={() => { if (done) setStep(s.id); }}
                      style={{ paddingBottom: isLast ? 0 : '1.25rem', cursor: done ? 'pointer' : 'default', paddingTop: '0.25rem' }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: active ? 700 : 500, opacity: active ? 1 : done ? 0.9 : 0.4, lineHeight: 1.2 }}>{s.title}</div>
                      <div style={{ fontSize: '0.6875rem', opacity: active ? 0.7 : done ? 0.5 : 0.25, marginTop: '0.125rem' }}>{s.subtitle}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ position: 'relative', zIndex: 1, marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1 }}>{Math.round(((step - 1) / (STEPS.length + 2)) * 100)}%</span>
                <span style={{ fontSize: '0.6875rem', opacity: 0.6 }}>complete</span>
              </div>
              <div style={{ fontSize: '0.6875rem', opacity: 0.45 }}>All rights reserved @Ka&apos;ana</div>
            </div>
          </aside>
        )}

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '180px', height: '180px', borderRadius: '50%', border: '28px solid rgba(234,88,12,0.04)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-25px', right: '8%', width: '100px', height: '100px', borderRadius: '50%', border: '18px solid rgba(234,88,12,0.03)', pointerEvents: 'none' }} />

          {isMobile && (
            <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #E7E5E4', display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#FFF' }}>
              {!logoError ? (
                <img src="/kaana-logo.png" alt="Ka'ana" style={{ width: '26px', height: '26px', objectFit: 'contain' }} onError={() => setLogoError(true)} />
              ) : (
                <div style={{ width: '26px', height: '26px', background: '#EA580C', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '0.8125rem', fontWeight: 700 }}>K</div>
              )}
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#1C1917' }}>Ka&apos;ana</span>
              <div style={{ display: 'flex', gap: '5px', marginLeft: 'auto' }}>
                {STEPS.map(s => (
                  <div key={s.id} style={{ width: s.id === step ? '22px' : '7px', height: '7px', borderRadius: '4px', background: s.id <= step ? '#EA580C' : '#D6D3D1', transition: 'all 0.3s' }} />
                ))}
              </div>
            </div>
          )}

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: isMobile ? '1.5rem 1.25rem' : '2.5rem 3.5rem', position: 'relative', zIndex: 1 }}>
            <div style={{ maxWidth: '540px', width: '100%', margin: '0 auto' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#A8A29E', marginBottom: '0.375rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Step {step}/{STEPS.length}</div>
              <h1 style={{ fontSize: isMobile ? '1.5rem' : '1.75rem', fontWeight: 700, color: '#1C1917', margin: '0 0 0.375rem', lineHeight: 1.2 }}>{stepDef.heading}</h1>
              <p style={{ fontSize: '0.9375rem', color: '#78716C', margin: '0 0 1.75rem', lineHeight: 1.5 }}>{stepDef.description}</p>

              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
              {step === 4 && renderStep4()}
              {step === 5 && renderStep5()}
              {step === 6 && renderStep6()}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginTop: '2rem' }}>
                {step > 1 && (
                  <button onClick={handleBack} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid #D6D3D1', background: '#FFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#78716C', flexShrink: 0, fontSize: '1.125rem' }}>
                    ←
                  </button>
                )}
                <button onClick={handleNext} disabled={!canProceed() || isExtracting}
                  style={{ padding: '0.75rem 2rem', background: canProceed() && !isExtracting ? '#EA580C' : '#D6D3D1', color: '#FFF', border: 'none', borderRadius: '10px', fontSize: '0.9375rem', fontWeight: 600, cursor: canProceed() && !isExtracting ? 'pointer' : 'not-allowed', transition: 'background 0.2s' }}
                  onMouseEnter={e => { if (canProceed() && !isExtracting) e.currentTarget.style.background = '#C2410C'; }}
                  onMouseLeave={e => { if (canProceed() && !isExtracting) e.currentTarget.style.background = '#EA580C'; }}>
                  {step === 6 ? (isExtracting ? 'Extracting...' : 'Extract & Review Menu') : 'Next'}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );

  function stepIcon(i: number) {
    const p = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'white', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    switch (i) {
      case 0: return <svg {...p}><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>;
      case 1: return <svg {...p}><path d="M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>;
      case 2: return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>;
      case 3: return <svg {...p}><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" /></svg>;
      case 4: return <svg {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
      case 5: return <svg {...p}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>;
      default: return null;
    }
  }

  function renderStep1() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div>
          <label style={lbl}>Restaurant name <span style={{ color: '#EA580C' }}>*</span></label>
          <input name="restaurantName" value={formData.restaurantName} onChange={handleInput} placeholder="e.g., Mama's Fish House" style={inp} onFocus={onF} onBlur={onB} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={lbl}>Cuisine type <span style={{ color: '#EA580C' }}>*</span></label>
            {customCuisine ? (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input name="cuisine" value={formData.cuisine} onChange={handleInput} placeholder="Enter your cuisine type" style={inp} onFocus={onF} onBlur={onB} autoFocus />
                <button type="button" onClick={() => { setCustomCuisine(false); setFormData(p => ({ ...p, cuisine: '' })); }}
                  style={{ padding: '0 0.75rem', border: '1.5px solid #D6D3D1', borderRadius: '10px', background: '#FFF', color: '#78716C', cursor: 'pointer', fontSize: '1rem', flexShrink: 0 }}>
                  ←
                </button>
              </div>
            ) : (
              <select name="cuisine" value={formData.cuisine} onChange={e => { if (e.target.value === '__other__') { setCustomCuisine(true); setFormData(p => ({ ...p, cuisine: '' })); } else handleInput(e); }}
                style={{ ...inp, cursor: 'pointer', appearance: 'none', backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'6\' viewBox=\'0 0 10 6\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l4 4 4-4\' stroke=\'%2378716C\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center' }}
                onFocus={onF} onBlur={onB}>
                <option value="">Select cuisine...</option>
                {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
                <option value="__other__">Other...</option>
              </select>
            )}
          </div>
          <div>
            <label style={lbl}>Phone number</label>
            <input name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handlePhoneChange} placeholder="(808) 555-0123" style={inp} onFocus={onF} onBlur={onB} />
          </div>
        </div>
        <div>
          <label style={lbl}>Address <span style={{ color: '#EA580C' }}>*</span></label>
          <input name="address" value={formData.address} onChange={handleInput} placeholder="123 Main St, Maui, HI 96753" style={inp} onFocus={onF} onBlur={onB} />
        </div>
        <div>
          <label style={lbl}>Theme</label>
          {customTheme ? (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input name="theme" value={formData.theme} onChange={handleInput} placeholder="Enter your theme" style={inp} onFocus={onF} onBlur={onB} autoFocus />
              <button type="button" onClick={() => { setCustomTheme(false); setFormData(p => ({ ...p, theme: '' })); }}
                style={{ padding: '0 0.75rem', border: '1.5px solid #D6D3D1', borderRadius: '10px', background: '#FFF', color: '#78716C', cursor: 'pointer', fontSize: '1rem', flexShrink: 0 }}>
                ←
              </button>
            </div>
          ) : (
            <select name="theme" value={formData.theme} onChange={e => { if (e.target.value === '__other__') { setCustomTheme(true); setFormData(p => ({ ...p, theme: '' })); } else handleInput(e); }}
              style={{ ...inp, cursor: 'pointer', appearance: 'none', backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'6\' viewBox=\'0 0 10 6\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l4 4 4-4\' stroke=\'%2378716C\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center' }}
              onFocus={onF} onBlur={onB}>
              <option value="">Select theme...</option>
              {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
              <option value="__other__">Other...</option>
            </select>
          )}
        </div>
      </div>
    );
  }

  function renderStep2() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <label style={lbl}>Restaurant bio <span style={{ color: '#EA580C' }}>*</span></label>
          <textarea name="bio" value={formData.bio} onChange={handleInput} rows={3} placeholder="Tell us about your restaurant..."
            style={{ ...inp, resize: 'vertical', lineHeight: 1.5 }} onFocus={onF} onBlur={onB} />
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.625rem' }}>Amenities</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4375rem' }}>
            {AMENITIES.map(a => {
              const on = formData.amenities.includes(a.id);
              return (
                <button key={a.id} type="button" onClick={() => toggleAmenity(a.id)}
                  style={{ padding: '0.4375rem 0.75rem', background: on ? '#FFF7ED' : '#FAFAF9', color: on ? '#EA580C' : '#57534E', border: `1.5px solid ${on ? '#EA580C' : '#E7E5E4'}`, borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3125rem', transition: 'all 0.15s' }}>
                  <span style={{ fontSize: '0.8125rem' }}>{a.icon}</span>{a.label}
                </button>
              );
            })}
            {customAmenities.map(ca => {
              const id = `custom-${ca}`;
              const on = formData.amenities.includes(id);
              return (
                <button key={id} type="button" onClick={() => toggleAmenity(id)}
                  style={{ padding: '0.4375rem 0.75rem', background: on ? '#FFF7ED' : '#FAFAF9', color: on ? '#EA580C' : '#57534E', border: `1.5px solid ${on ? '#EA580C' : '#E7E5E4'}`, borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3125rem', transition: 'all 0.15s' }}>
                  <span style={{ fontSize: '0.8125rem' }}>✦</span>{ca}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.625rem' }}>
            <input value={newAmenity} onChange={e => setNewAmenity(e.target.value)} placeholder="Add custom amenity..."
              style={{ ...inp, flex: 1, fontSize: '0.8125rem' }} onFocus={onF} onBlur={onB}
              onKeyDown={e => {
                if (e.key === 'Enter' && newAmenity.trim()) {
                  e.preventDefault();
                  const label = newAmenity.trim();
                  const id = `custom-${label}`;
                  if (!customAmenities.includes(label)) setCustomAmenities(p => [...p, label]);
                  if (!formData.amenities.includes(id)) setFormData(p => ({ ...p, amenities: [...p.amenities, id] }));
                  setNewAmenity('');
                }
              }} />
            <button type="button" onClick={() => {
              if (!newAmenity.trim()) return;
              const label = newAmenity.trim();
              const id = `custom-${label}`;
              if (!customAmenities.includes(label)) setCustomAmenities(p => [...p, label]);
              if (!formData.amenities.includes(id)) setFormData(p => ({ ...p, amenities: [...p.amenities, id] }));
              setNewAmenity('');
            }}
              style={{ padding: '0.4375rem 0.875rem', background: newAmenity.trim() ? '#EA580C' : '#D6D3D1', color: '#FFF', border: 'none', borderRadius: '10px', fontSize: '0.8125rem', fontWeight: 600, cursor: newAmenity.trim() ? 'pointer' : 'not-allowed', transition: 'background 0.15s', flexShrink: 0 }}>
              + Add
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderStep3() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div
          style={{ border: '2px dashed #D6D3D1', borderRadius: '12px', padding: isMobile ? '1.25rem' : '1.5rem', textAlign: 'center', background: '#FAFAF9', cursor: 'pointer', transition: 'border-color 0.2s, background 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#EA580C'; e.currentTarget.style.background = '#FFF7ED'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#D6D3D1'; e.currentTarget.style.background = '#FAFAF9'; }}>
          <input type="file" accept="image/*" onChange={handlePhotoUpload} multiple style={{ display: 'none' }} id="photo-upload" />
          <label htmlFor="photo-upload" style={{ cursor: 'pointer', display: 'block' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 0.5rem' }}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#44403C', marginBottom: '0.125rem' }}>Add restaurant photos</div>
            <div style={{ fontSize: '0.8125rem', color: '#A8A29E' }}>{isMobile ? 'Tap to select from gallery or take a photo' : 'Click to browse · drag & drop supported'}</div>
          </label>
        </div>

        {photos.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '140px' : '150px'}, 1fr))`, gap: '0.625rem' }}>
            {photos.map(p => (
              <div key={p.id} style={{ position: 'relative', aspectRatio: '4/3', borderRadius: '12px', overflow: 'hidden', border: '1.5px solid #E7E5E4', background: '#F5F5F4', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <img src={p.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <button type="button" onClick={() => removePhoto(p.id)}
                  style={{ position: 'absolute', top: '6px', right: '6px', width: '26px', height: '26px', borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,0.6)', color: '#FFF', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, lineHeight: 1, backdropFilter: 'blur(4px)' }}>
                  ✕
                </button>
              </div>
            ))}
            <label htmlFor="photo-upload"
              style={{ aspectRatio: '4/3', borderRadius: '12px', border: '2px dashed #D6D3D1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#FAFAF9', transition: 'border-color 0.15s, background 0.15s', color: '#A8A29E', gap: '0.25rem' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#EA580C'; e.currentTarget.style.background = '#FFF7ED'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#D6D3D1'; e.currentTarget.style.background = '#FAFAF9'; }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 300, lineHeight: 1 }}>+</span>
              <span style={{ fontSize: '0.6875rem', fontWeight: 500 }}>Add more</span>
            </label>
          </div>
        )}

        {photos.length > 0 && (
          <div style={{ fontSize: '0.8125rem', color: '#78716C', textAlign: 'center' }}>
            {photos.length} photo{photos.length !== 1 ? 's' : ''} added
          </div>
        )}
      </div>
    );
  }

  function renderStep4() {
    const formatHandle = (name: string, val: string) => {
      if (!val) return '';
      if (name === 'facebook' && (val.startsWith('http') || val.includes('.'))) return val;
      return val.startsWith('@') ? val : `@${val}`;
    };
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div>
          <label style={lbl}>Website</label>
          <input name="websiteUrl" type="url" value={formData.websiteUrl} onChange={handleInput} placeholder="https://yourrestaurant.com" style={inp} onFocus={onF} onBlur={onB} />
        </div>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Social media</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {([
            { name: 'facebook', label: 'Facebook', ph: 'URL or @username', color: '#1877F2', d: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' },
            { name: 'instagram', label: 'Instagram', ph: '@username', color: '#E4405F', d: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z' },
            { name: 'tiktok', label: 'TikTok', ph: '@username', color: '#000', d: 'M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
            { name: 'twitter', label: 'Twitter / X', ph: '@username', color: '#000', d: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
          ] as const).map(s => {
            const val = formData[s.name as keyof FormData] as string;
            const chip = formatHandle(s.name, val);
            return (
              <div key={s.name}>
                <label style={{ ...lbl, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill={s.color}><path d={s.d} /></svg>
                  {s.label}
                </label>
                <input name={s.name} value={val} onChange={handleInput} placeholder={s.ph} style={inp} onFocus={onF} onBlur={onB} />
                {chip && (
                  <div style={{ marginTop: '0.375rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, color: '#EA580C' }}>
                      {chip}
                      <button type="button" onClick={() => setFormData(p => ({ ...p, [s.name]: '' }))}
                        style={{ width: '16px', height: '16px', borderRadius: '50%', border: 'none', background: '#FDBA74', color: '#FFF', cursor: 'pointer', fontSize: '0.625rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, lineHeight: 1 }}>
                        ✕
                      </button>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderStep5() {
    const weekdays: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const weekends: DayOfWeek[] = ['saturday', 'sunday'];
    const toggleHappyDay = (day: DayOfWeek) => {
      setFormData(p => ({ ...p, happyHourDays: p.happyHourDays.includes(day) ? p.happyHourDays.filter(d => d !== day) : [...p.happyHourDays, day] }));
    };
    const setHappyGroup = (group: DayOfWeek[]) => {
      setFormData(p => {
        const allIn = group.every(d => p.happyHourDays.includes(d));
        return { ...p, happyHourDays: allIn ? p.happyHourDays.filter(d => !group.includes(d)) : [...new Set([...p.happyHourDays, ...group])] };
      });
    };
    const openDays = DAYS.filter(d => !formData.operatingHours[d].closed);
    const specialHints = ['Mojito Monday', 'Taco Tuesday', 'Wine Wednesday', 'Throwback Thursday', 'Fish Friday', 'Brunch Saturday', 'Sunday Roast'];
    const toggle = (on: boolean): React.CSSProperties => ({
      width: '38px', height: '22px', borderRadius: '11px', padding: '2px', cursor: 'pointer', border: 'none',
      background: on ? '#EA580C' : '#D6D3D1', transition: 'background 0.2s', position: 'relative', flexShrink: 0,
    });
    const knob = (on: boolean): React.CSSProperties => ({
      width: '18px', height: '18px', borderRadius: '50%', background: '#FFF',
      boxShadow: '0 1px 3px rgba(0,0,0,0.15)', transition: 'transform 0.2s',
      transform: on ? 'translateX(16px)' : 'translateX(0)',
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.375rem' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Operating hours</div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.375rem' }}>
            {DAYS.map((day, i) => {
              const isOpen = !formData.operatingHours[day].closed;
              return (
                <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4375rem 0.625rem', background: '#FAFAF9', borderRadius: '10px', border: '1px solid #F5F5F4' }}>
                  <button type="button" onClick={() => toggleDay(day)} style={toggle(isOpen)} aria-label={`Toggle ${DAY_SHORT[i]}`}>
                    <div style={knob(isOpen)} />
                  </button>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isOpen ? '#44403C' : '#A8A29E', minWidth: '28px' }}>{DAY_SHORT[i]}</span>
                  {isOpen ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1 }}>
                      <TimePicker compact value={formData.operatingHours[day].open} onChange={v => handleHours(day, 'open', v)} />
                      <span style={{ color: '#78716C', fontSize: '0.6875rem' }}>–</span>
                      <TimePicker compact value={formData.operatingHours[day].close} onChange={v => handleHours(day, 'close', v)} />
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: '#A8A29E', fontStyle: 'italic' }}>Closed</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Happy Hour</span>
            <button type="button" onClick={() => setFormData(p => ({ ...p, happyHourEnabled: !p.happyHourEnabled }))} style={toggle(formData.happyHourEnabled)} aria-label="Toggle happy hour">
              <div style={knob(formData.happyHourEnabled)} />
            </button>
          </div>
          {formData.happyHourEnabled && (
            <div style={{ padding: '0.875rem', background: '#FAFAF9', borderRadius: '10px', border: '1px solid #F5F5F4', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 500, color: '#78716C', marginBottom: '0.375rem' }}>Which days?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3125rem' }}>
                  <button type="button" onClick={() => setHappyGroup(weekdays)}
                    style={{ padding: '0.25rem 0.5rem', background: weekdays.every(d => formData.happyHourDays.includes(d)) ? '#EA580C' : '#FFF', color: weekdays.every(d => formData.happyHourDays.includes(d)) ? '#FFF' : '#78716C', border: '1px solid #D6D3D1', borderRadius: '6px', fontSize: '0.6875rem', fontWeight: 600, cursor: 'pointer' }}>
                    Weekdays
                  </button>
                  <button type="button" onClick={() => setHappyGroup(weekends)}
                    style={{ padding: '0.25rem 0.5rem', background: weekends.every(d => formData.happyHourDays.includes(d)) ? '#EA580C' : '#FFF', color: weekends.every(d => formData.happyHourDays.includes(d)) ? '#FFF' : '#78716C', border: '1px solid #D6D3D1', borderRadius: '6px', fontSize: '0.6875rem', fontWeight: 600, cursor: 'pointer' }}>
                    Weekends
                  </button>
                  <span style={{ width: '1px', background: '#E7E5E4', margin: '0 0.125rem' }} />
                  {DAYS.map((day, i) => (
                    <button key={day} type="button" onClick={() => toggleHappyDay(day)}
                      style={{ padding: '0.25rem 0.5rem', background: formData.happyHourDays.includes(day) ? '#FFF7ED' : '#FFF', color: formData.happyHourDays.includes(day) ? '#EA580C' : '#78716C', border: `1px solid ${formData.happyHourDays.includes(day) ? '#EA580C' : '#D6D3D1'}`, borderRadius: '6px', fontSize: '0.6875rem', fontWeight: 600, cursor: 'pointer' }}>
                      {DAY_SHORT[i]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 500, color: '#78716C', marginBottom: '0.375rem' }}>Time</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TimePicker value={formData.happyHourStart} onChange={v => setFormData(p => ({ ...p, happyHourStart: v }))} />
                  <span style={{ color: '#78716C', fontSize: '0.75rem', fontWeight: 500 }}>to</span>
                  <TimePicker value={formData.happyHourEnd} onChange={v => setFormData(p => ({ ...p, happyHourEnd: v }))} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: showSpecials ? '0.5rem' : 0 }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Daily Specials</span>
            <button type="button" onClick={() => setShowSpecials(p => !p)} style={toggle(showSpecials)} aria-label="Toggle daily specials">
              <div style={knob(showSpecials)} />
            </button>
          </div>
          {showSpecials && (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.375rem' }}>
              {DAYS.map((day, i) => {
                if (formData.operatingHours[day].closed) return null;
                return (
                  <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#44403C', minWidth: '32px' }}>{DAY_SHORT[i]}</span>
                    <input value={formData.dailySpecials[day]} onChange={e => setFormData(p => ({ ...p, dailySpecials: { ...p.dailySpecials, [day]: e.target.value } }))}
                      placeholder={specialHints[i]} style={{ ...inp, padding: '0.4375rem 0.75rem', fontSize: '0.8125rem' }} onFocus={onF} onBlur={onB} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  function renderStep6() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ border: '2px dashed #D6D3D1', borderRadius: '12px', padding: '2rem', textAlign: 'center', background: '#FAFAF9', cursor: 'pointer', transition: 'border-color 0.2s, background 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#EA580C'; e.currentTarget.style.background = '#FFF7ED'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#D6D3D1'; e.currentTarget.style.background = '#FAFAF9'; }}>
          <input type="file" accept="image/*,.pdf" onChange={handleFileUpload} multiple style={{ display: 'none' }} id="menu-upload" />
          <label htmlFor="menu-upload" style={{ cursor: 'pointer', display: 'block' }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 0.625rem' }}>
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: '#44403C', marginBottom: '0.25rem' }}>Upload menu photos or PDFs</div>
            <div style={{ fontSize: '0.8125rem', color: '#A8A29E' }}>Click to browse &middot; multiple files supported</div>
          </label>
        </div>
        {uploadedFiles.map(f => (
          <div key={f.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.75rem 1rem', background: '#FAFAF9', borderRadius: '10px', border: '1px solid #E7E5E4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
              </svg>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1C1917', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.file.name}</div>
                <div style={{ fontSize: '0.6875rem', color: '#A8A29E', marginTop: '0.0625rem' }}>{(f.file.size / 1024).toFixed(1)} KB</div>
              </div>
              <button type="button" onClick={() => removeFile(f.id)}
                style={{ width: '28px', height: '28px', borderRadius: '8px', border: 'none', background: '#FEE2E2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8125rem', flexShrink: 0 }}>
                ✕
              </button>
            </div>
            <select value={f.label} onChange={e => updateFileLabel(f.id, e.target.value)}
              style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #D6D3D1', borderRadius: '8px', fontSize: '0.8125rem', fontWeight: 600, color: f.label ? '#1C1917' : '#A8A29E', background: '#F5F0EB', cursor: 'pointer', fontFamily: 'inherit', appearance: 'none', backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'6\' viewBox=\'0 0 10 6\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l4 4 4-4\' stroke=\'%2378716C\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center' }}
              onFocus={onF} onBlur={onB}>
              <option value="">Select meal type...</option>
              <option value="All Day">All Day</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Drinks">Drinks</option>
            </select>
          </div>
        ))}
      </div>
    );
  }

  function handleGetStarted() {
    setSplashActive(true);
    setTimeout(() => {
      setShowWelcome(false);
      setTimeout(() => setSplashActive(false), 100);
    }, 900);
  }

  function renderWelcome() {
    const orbs = [
      { w: 220, x: -5, y: -8, dur: 20, del: 0, op: 0.07 },
      { w: 160, x: 85, y: 5, dur: 24, del: -6, op: 0.05 },
      { w: 100, x: 10, y: 65, dur: 18, del: -10, op: 0.06 },
      { w: 140, x: 78, y: 55, dur: 22, del: -3, op: 0.04 },
      { w: 80, x: 45, y: 10, dur: 16, del: -8, op: 0.05 },
      { w: 60, x: 60, y: 80, dur: 26, del: -14, op: 0.06 },
    ];

    return (
      <div style={{ minHeight: '100vh', background: '#F5F0EB', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes w-fadeUp { from { opacity:0; transform:translateY(30px) } to { opacity:1; transform:translateY(0) } }
          @keyframes w-fadeIn { from { opacity:0 } to { opacity:1 } }
          @keyframes w-shimmer { 0% { background-position:-200% center } 100% { background-position:200% center } }
          @keyframes w-splash { 0% { transform:translate(-50%,-50%) scale(0); border-radius:50% } 60% { border-radius:50% } 100% { transform:translate(-50%,-50%) scale(4); border-radius:0 } }
          @keyframes w-wave1 { 0% { transform:translateX(0) } 100% { transform:translateX(-50%) } }
          @keyframes w-wave2 { 0% { transform:translateX(-50%) } 100% { transform:translateX(0) } }
          @keyframes w-ring1 {
            0%,100% { transform:translate(-50%,-50%) scale(1) rotate(0deg); border-radius:50% }
            25% { transform:translate(-50%,-50%) scale(1.1) rotate(90deg); border-radius:45% 55% 50% 50% }
            50% { transform:translate(-50%,-50%) scale(0.95) rotate(180deg); border-radius:50% 45% 55% 50% }
            75% { transform:translate(-50%,-50%) scale(1.05) rotate(270deg); border-radius:55% 50% 45% 50% }
          }
          @keyframes w-ring2 {
            0%,100% { transform:translate(-50%,-50%) scale(1) rotate(0deg); border-radius:50% }
            33% { transform:translate(-50%,-50%) scale(1.08) rotate(-120deg); border-radius:48% 52% 55% 45% }
            66% { transform:translate(-50%,-50%) scale(0.92) rotate(-240deg); border-radius:52% 48% 45% 55% }
          }
          @keyframes w-orb-drift {
            0%,100% { transform:translate(0,0) }
            25% { transform:translate(20px,-25px) }
            50% { transform:translate(-15px,-40px) }
            75% { transform:translate(25px,-10px) }
          }
        `}} />

        {/* Flowing wave lines */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%', pointerEvents: 'none', overflow: 'hidden', opacity: 0.5 }}>
          {[0.06, 0.04, 0.03].map((op, wi) => (
            <div key={wi} style={{ position: 'absolute', bottom: `${wi * 12}%`, left: 0, width: '200%', animation: `${wi % 2 === 0 ? 'w-wave1' : 'w-wave2'} ${18 + wi * 6}s linear infinite` }}>
              <svg viewBox="0 0 2400 120" preserveAspectRatio="none" style={{ width: '100%', height: `${50 + wi * 15}px`, display: 'block' }}>
                <path d={`M0,${40 + wi * 10} C200,${10 + wi * 5} 400,${70 + wi * 10} 600,${40 + wi * 10} C800,${10 + wi * 5} 1000,${70 + wi * 10} 1200,${40 + wi * 10} C1400,${10 + wi * 5} 1600,${70 + wi * 10} 1800,${40 + wi * 10} C2000,${10 + wi * 5} 2200,${70 + wi * 10} 2400,${40 + wi * 10}`}
                  fill="none" stroke="#EA580C" strokeWidth={1.5 - wi * 0.3} opacity={op} />
              </svg>
            </div>
          ))}
        </div>

        {/* Morphing rings — 2 mobile, 3 tablet, 4 desktop */}
        {[
          { top: '12%', right: '6%', left: 'auto', bottom: 'auto', size: isMobile ? 160 : 220, dur1: 16, dur2: 20, dur3: 24, show: true },
          { top: 'auto', right: 'auto', left: '55%', bottom: '8%', size: isMobile ? 130 : 170, dur1: 18, dur2: 22, dur3: 26, show: true },
          { top: '10%', right: 'auto', left: '8%', bottom: 'auto', size: 190, dur1: 20, dur2: 24, dur3: 28, show: !isMobile },
          { top: 'auto', right: '15%', left: 'auto', bottom: '30%', size: 150, dur1: 22, dur2: 18, dur3: 30, show: !isMobile && typeof window !== 'undefined' && window.innerWidth >= 1024 },
        ].filter(r => r.show).map((r, i) => (
          <div key={i} style={{ position: 'absolute', top: r.top, right: r.right, left: r.left, bottom: r.bottom, width: `${r.size}px`, height: `${r.size}px`, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: '100%', height: '100%', border: '1.5px solid rgba(234,88,12,0.18)', animation: `w-ring1 ${r.dur1}s ease-in-out infinite` }} />
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: '70%', height: '70%', border: '1.5px solid rgba(234,88,12,0.13)', animation: `w-ring2 ${r.dur2}s ease-in-out infinite` }} />
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: '42%', height: '42%', border: '1px solid rgba(234,88,12,0.09)', animation: `w-ring1 ${r.dur3}s ease-in-out infinite reverse` }} />
          </div>
        ))}

        {/* Soft gradient orbs */}
        {orbs.map((o, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}px`, height: `${o.w}px`,
            borderRadius: '50%', background: 'radial-gradient(circle, rgba(234,88,12,0.1) 0%, transparent 70%)',
            pointerEvents: 'none', filter: 'blur(50px)', opacity: o.op,
            animation: `w-orb-drift ${o.dur}s ease-in-out infinite`,
            animationDelay: `${o.del}s`,
          }} />
        ))}

        {/* Top bar */}
        <div style={{ padding: isMobile ? '1.25rem' : '1.75rem 2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {!logoError ? (
              <img src="/kaana-logo.png" alt="Ka'ana" style={{ width: '38px', height: '38px', objectFit: 'contain' }} onError={() => setLogoError(true)} />
            ) : (
              <div style={{ width: '38px', height: '38px', background: '#EA580C', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '1.125rem', fontWeight: 700 }}>K</div>
            )}
            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1C1917', letterSpacing: '-0.01em' }}>Ka&apos;ana</span>
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 500, color: '#A8A29E', letterSpacing: '0.02em' }}>Restaurant Portal</div>
        </div>

        {/* Main content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '0 1.5rem 3rem' : '0 2rem 4rem', position: 'relative', zIndex: 5 }}>
          <div style={{ textAlign: 'center', maxWidth: '720px' }}>

            <h1 style={{
              fontSize: isMobile ? '2.5rem' : '4.5rem',
              fontWeight: 800,
              color: '#1C1917',
              lineHeight: 1.02,
              letterSpacing: '-0.045em',
              margin: '0 0 1rem',
              animation: 'w-fadeUp 0.8s ease both 0.15s',
            }}>
              Bring your<br />
              <span style={{ background: 'linear-gradient(135deg, #EA580C 0%, #B91C1C 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Business
              </span>
              {' '}to{' '}
              <span style={{ background: 'linear-gradient(135deg, #EA580C 0%, #B91C1C 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Ka&apos;ana
              </span>
            </h1>

            <p style={{
              fontSize: isMobile ? '1rem' : '1.1875rem',
              color: '#78716C',
              lineHeight: 1.65,
              margin: '0 auto 2.5rem',
              maxWidth: '440px',
              fontWeight: 400,
              animation: 'w-fadeUp 0.8s ease both 0.3s',
            }}>
              Set up your profile, upload your menu, and start connecting with diners across Hawai&apos;i — all in under five minutes.
            </p>

            <div style={{ animation: 'w-fadeUp 0.8s ease both 0.45s' }}>
              <button onClick={handleGetStarted}
                style={{
                  padding: '1.0625rem 2.75rem', background: '#EA580C', color: '#FFF', border: 'none', borderRadius: '12px',
                  fontSize: '1.0625rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '-0.01em', position: 'relative', overflow: 'hidden',
                  boxShadow: '0 4px 20px rgba(234,88,12,0.3)', transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.background = '#C2410C'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(234,88,12,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = '#EA580C'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(234,88,12,0.3)'; }}>
                <span style={{ position: 'relative', zIndex: 1 }}>Get Started</span>
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
                  backgroundSize: '200% 100%', animation: 'w-shimmer 3s ease-in-out infinite',
                }} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1px', marginTop: '2.5rem', animation: 'w-fadeUp 0.8s ease both 0.6s' }}>
              {[
                { n: '6 Steps', d: 'Simple guided form' },
                { n: 'AI Powered', d: 'Menu auto-extraction' },
                { n: '5 Minutes', d: 'Quick setup time' },
              ].map((s, i) => (
                <div key={i} style={{
                  flex: 1, padding: '1rem 1.25rem', textAlign: 'center',
                  background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(8px)',
                  borderLeft: i > 0 ? '1px solid #E7E5E4' : 'none',
                  borderRadius: i === 0 ? '12px 0 0 12px' : i === 2 ? '0 12px 12px 0' : '0',
                  border: '1px solid #E7E5E4',
                  borderRight: i < 2 ? 'none' : '1px solid #E7E5E4',
                }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1C1917', marginBottom: '0.125rem' }}>{s.n}</div>
                  <div style={{ fontSize: '0.6875rem', color: '#A8A29E', fontWeight: 500 }}>{s.d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '1.25rem 2rem', textAlign: 'center', position: 'relative', zIndex: 5 }}>
          <div style={{ fontSize: '0.6875rem', color: '#A8A29E' }}>Powering Hawai&apos;i&apos;s restaurant discovery</div>
        </div>

        {/* Orange splash transition */}
        {splashActive && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 100, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', width: '200vmax', height: '200vmax', background: 'linear-gradient(135deg, #EA580C, #9A3412)', animation: 'w-splash 0.85s cubic-bezier(0.4, 0, 0.2, 1) forwards' }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: '0.75rem', animation: 'w-fadeIn 0.3s ease both 0.4s', color: '#FFF' }}>
              {!logoError ? (
                <img src="/kaana-logo.png" alt="" style={{ width: '44px', height: '44px', objectFit: 'contain' }} onError={() => setLogoError(true)} />
              ) : (
                <div style={{ width: '44px', height: '44px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700 }}>K</div>
              )}
              <span style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Ka&apos;ana</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderReview() {
    const previewGrouped = filteredItems.reduce<Record<string, MenuItem[]>>((a, i) => {
      const c = i.category || 'Uncategorized'; if (!a[c]) a[c] = []; a[c].push(i); return a;
    }, {});
    const progressSteps = [...STEPS.map(s => s.title), 'Menu Review'];
    const currentIdx = progressSteps.length - 1;

    return (
      <div style={{ minHeight: '100vh', background: '#F5F0EB' }}>
        <header style={{ background: '#FFF', borderBottom: '1px solid #E7E5E4' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0.875rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              {!logoError ? (
                <img src="/kaana-logo.png" alt="Ka'ana" style={{ width: '32px', height: '32px', objectFit: 'contain' }} onError={() => setLogoError(true)} />
              ) : (
                <div style={{ width: '32px', height: '32px', background: '#EA580C', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '1rem', fontWeight: 700 }}>K</div>
              )}
              <div style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1C1917' }}>Ka&apos;ana</div>
              <div style={{ marginLeft: '0.5rem', padding: '0.25rem 0.625rem', background: '#FFF7ED', borderRadius: '9999px', border: '1px solid #FED7AA' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#EA580C' }}>{Math.round((STEPS.length / (STEPS.length + 2)) * 100)}%</span>
              </div>
            </div>
            <button onClick={goBackToForm} style={{ padding: '0.5rem 1.125rem', background: '#FFF', border: '1.5px solid #D6D3D1', borderRadius: '10px', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', color: '#44403C' }}>
              ← Back to form
            </button>
          </div>

          <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1.5rem 0.875rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
              {progressSteps.map((label, i) => {
                const isCompleted = i < currentIdx;
                const isCurrent = i === currentIdx;
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < progressSteps.length - 1 ? 1 : 'none' }}>
                    <button onClick={() => { if (isCompleted) goToStep(i + 1); }}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', background: 'none', border: 'none', padding: 0, cursor: isCompleted ? 'pointer' : 'default', whiteSpace: 'nowrap' }}
                      title={isCompleted ? `Go back to ${label}` : undefined}>
                      <div style={{
                        width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 700, flexShrink: 0,
                        background: isCurrent ? '#EA580C' : isCompleted ? '#16A34A' : '#E7E5E4',
                        color: isCurrent || isCompleted ? '#FFF' : '#A8A29E',
                      }}>
                        {isCompleted ? '✓' : i + 1}
                      </div>
                      {(!isMobile || isCurrent) && (
                        <span style={{ fontSize: '0.6875rem', fontWeight: isCurrent ? 700 : 600, color: isCurrent ? '#EA580C' : isCompleted ? '#16A34A' : '#A8A29E' }}>
                          {label}
                        </span>
                      )}
                    </button>
                    {i < progressSteps.length - 1 && (
                      <div style={{ flex: 1, height: '2px', background: isCompleted ? '#16A34A' : '#E7E5E4', margin: '0 0.375rem', minWidth: '8px' }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </header>

        <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 1rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1C1917', marginBottom: '0.25rem' }}>Review Menu Items</h1>
            <p style={{ fontSize: '0.875rem', color: '#78716C' }}>AI found {menuItems.length} items. Edit, remove, or add more below.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1fr) 320px', gap: '1.5rem', alignItems: 'start' }}>
            <section style={{ background: '#FFF', borderRadius: '14px', padding: '1.5rem 2rem', border: '1px solid #E7E5E4' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: '#EA580C' }}>Menu Items ({menuItems.length})</h2>

              <div style={{ marginBottom: '1.25rem', padding: '0.875rem 1rem', background: '#FFF7ED', borderRadius: '10px', border: '1px solid #FED7AA' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: formData.signatureDishes.length > 0 ? '0.5rem' : 0 }}>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#EA580C', textTransform: 'uppercase', letterSpacing: '0.06em' }}>★ Signature Dishes ({formData.signatureDishes.length}/5)</div>
                  <div style={{ fontSize: '0.6875rem', color: '#9A3412', opacity: 0.7 }}>Click ★ next to items below</div>
                </div>
                {formData.signatureDishes.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                    {formData.signatureDishes.map(name => (
                      <span key={name} style={{ padding: '0.3125rem 0.625rem', background: '#FFF', border: '1.5px solid #FDBA74', borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 600, color: '#9A3412', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        ★ {name}
                        <button type="button" onClick={() => toggleSignatureDish(name)}
                          style={{ background: 'none', border: 'none', color: '#DC2626', cursor: 'pointer', fontSize: '0.75rem', padding: '0 0.125rem', lineHeight: 1 }}>✕</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {mealTypes.length > 1 && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Meal Type</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {mealTypes.map(m => (
                      <button key={m} onClick={() => setSelectedMealTypes(p => p.includes(m) ? p.filter(x => x !== m) : [...p, m])}
                        style={{ padding: '0.375rem 0.75rem', background: selectedMealTypes.includes(m) ? '#FFF7ED' : '#FAFAF9', color: selectedMealTypes.includes(m) ? '#EA580C' : '#57534E', border: `1.5px solid ${selectedMealTypes.includes(m) ? '#EA580C' : '#E7E5E4'}`, borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {categories.length > 1 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {categories.map(c => (
                      <button key={c} onClick={() => setSelectedCategories(p => p.includes(c) ? p.filter(x => x !== c) : [...p, c])}
                        style={{ padding: '0.375rem 0.75rem', background: selectedCategories.includes(c) ? '#FFF7ED' : '#FAFAF9', color: selectedCategories.includes(c) ? '#EA580C' : '#57534E', border: `1.5px solid ${selectedCategories.includes(c) ? '#EA580C' : '#E7E5E4'}`, borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {filteredItems.map((item, i) => {
                    const isStarred = formData.signatureDishes.includes(item.itemName);
                    const atMax = formData.signatureDishes.length >= 5;
                    const starDisabled = !isStarred && atMax;
                    return (
                    <div key={i} style={{ background: '#FAFAF9', borderRadius: '10px', padding: '1rem', border: `1.5px solid ${isStarred ? '#FDBA74' : '#E7E5E4'}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
                        <button type="button" onClick={() => { if (item.itemName.trim()) toggleSignatureDish(item.itemName); }}
                          disabled={starDisabled}
                          style={{ background: 'none', border: 'none', cursor: starDisabled ? 'not-allowed' : 'pointer', fontSize: '1.25rem', padding: 0, lineHeight: 1, color: isStarred ? '#EA580C' : starDisabled ? '#E7E5E4' : '#D6D3D1', flexShrink: 0 }}>
                          {isStarred ? '★' : '☆'}
                        </button>
                        <input value={item.itemName} onChange={e => updateMenuItem(i, 'itemName', e.target.value)} placeholder="Item name" style={{ ...inp, fontWeight: 600, flex: 1 }} onFocus={onF} onBlur={onB} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem', marginBottom: '0.625rem' }}>
                        <input value={item.category} onChange={e => updateMenuItem(i, 'category', e.target.value)} placeholder="Category" style={inp} onFocus={onF} onBlur={onB} />
                        <input value={item.price} onChange={e => updateMenuItem(i, 'price', e.target.value)} placeholder="Price" style={inp} onFocus={onF} onBlur={onB} />
                      </div>
                      <textarea value={item.description} onChange={e => updateMenuItem(i, 'description', e.target.value)} placeholder="Description" rows={2}
                        style={{ ...inp, resize: 'vertical', marginBottom: '0.625rem' }} onFocus={onF} onBlur={onB} />
                      <button onClick={() => deleteMenuItem(i)} style={{ padding: '0.4375rem 0.875rem', background: '#FEE2E2', border: 'none', borderRadius: '8px', color: '#DC2626', fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
                    </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #EA580C' }}>
                        {['', 'Item Name', 'Category', 'Price', 'Description', ''].map((h, hi) => (
                          <th key={hi} style={{ padding: '0.75rem 0.5rem', textAlign: 'left', fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em', width: hi === 0 ? '32px' : undefined }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredItems.map((item, i) => {
                        const isStarred = formData.signatureDishes.includes(item.itemName);
                        const atMax = formData.signatureDishes.length >= 5;
                        const starDisabled = !isStarred && atMax;
                        return (
                        <tr key={i} style={{ borderBottom: '1px solid #F5F5F4' }}>
                          <td style={{ padding: '0.5rem', width: '32px' }}>
                            <button type="button" onClick={() => { if (item.itemName.trim()) toggleSignatureDish(item.itemName); }}
                              disabled={starDisabled}
                              style={{ background: 'none', border: 'none', cursor: starDisabled ? 'not-allowed' : 'pointer', fontSize: '1.125rem', padding: 0, lineHeight: 1, color: isStarred ? '#EA580C' : starDisabled ? '#E7E5E4' : '#D6D3D1', transition: 'color 0.15s' }}
                              title={isStarred ? 'Remove from signature' : starDisabled ? 'Max 5 reached' : 'Add to signature'}>
                              {isStarred ? '★' : '☆'}
                            </button>
                          </td>
                          <td style={{ padding: '0.5rem' }}><input value={item.itemName} onChange={e => updateMenuItem(i, 'itemName', e.target.value)} style={{ ...inp, padding: '0.4375rem 0.625rem', fontSize: '0.8125rem' }} onFocus={onF} onBlur={onB} /></td>
                          <td style={{ padding: '0.5rem' }}><input value={item.category} onChange={e => updateMenuItem(i, 'category', e.target.value)} style={{ ...inp, padding: '0.4375rem 0.625rem', fontSize: '0.8125rem' }} onFocus={onF} onBlur={onB} /></td>
                          <td style={{ padding: '0.5rem' }}><input value={item.price} onChange={e => updateMenuItem(i, 'price', e.target.value)} style={{ ...inp, padding: '0.4375rem 0.625rem', fontSize: '0.8125rem' }} onFocus={onF} onBlur={onB} /></td>
                          <td style={{ padding: '0.5rem' }}><textarea value={item.description} onChange={e => updateMenuItem(i, 'description', e.target.value)} rows={2} style={{ ...inp, padding: '0.4375rem 0.625rem', fontSize: '0.8125rem', resize: 'vertical' }} onFocus={onF} onBlur={onB} /></td>
                          <td style={{ padding: '0.5rem' }}><button onClick={() => deleteMenuItem(i)} style={{ padding: '0.375rem 0.625rem', background: '#FEE2E2', border: 'none', borderRadius: '6px', color: '#DC2626', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>Delete</button></td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <button onClick={addNewMenuItem}
                style={{ width: '100%', marginTop: '1rem', padding: '0.625rem', background: '#FFF', border: '2px dashed #D6D3D1', borderRadius: '10px', color: '#78716C', fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer' }}>
                + Add Item
              </button>
            </section>

            {!isMobile && (
              <aside style={{ position: 'sticky', top: '1.5rem', background: '#FFF', borderRadius: '14px', padding: '1.25rem', border: '1px solid #E7E5E4', maxHeight: 'calc(100vh - 3rem)', overflowY: 'auto' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.875rem', color: '#EA580C' }}>Preview</h3>
                {filteredItems.length === 0 ? (
                  <div style={{ fontSize: '0.8125rem', color: '#A8A29E', textAlign: 'center', padding: '2rem 0' }}>No items to preview</div>
                ) : (
                  <>
                    <div style={{ fontSize: '0.8125rem', color: '#A8A29E', marginBottom: '1rem' }}>Showing {filteredItems.length} items</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      {Object.entries(previewGrouped).map(([cat, items]) => (
                        <div key={cat}>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1C1917', marginBottom: '0.5rem', paddingBottom: '0.375rem', borderBottom: '2px solid #FED7AA', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{cat}</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {items.map((item, j) => (
                              <div key={j} style={{ padding: '0.75rem', background: '#FAFAF9', borderRadius: '8px', border: '1px solid #F5F5F4' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', flex: 1, flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1C1917' }}>{item.itemName || 'Unnamed'}</span>
                                    {item.mealType && item.mealType !== 'All Day' && item.mealType !== 'General' && (
                                      <span style={{ padding: '0.0625rem 0.375rem', background: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA', borderRadius: '9999px', fontSize: '0.625rem', fontWeight: 600 }}>{item.mealType}</span>
                                    )}
                                  </div>
                                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#EA580C', whiteSpace: 'nowrap' }}>{item.price || '$0'}</span>
                                </div>
                                {item.description && <div style={{ fontSize: '0.75rem', color: '#78716C', lineHeight: 1.4, marginTop: '0.375rem' }}>{item.description}</div>}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </aside>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.875rem', marginTop: '1.5rem' }}>
            <button onClick={goBackToForm}
              style={{ padding: '0.875rem', background: '#FFF', border: '1.5px solid #D6D3D1', borderRadius: '10px', color: '#78716C', fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer' }}>
              ← Back to Form
            </button>
            <button onClick={() => { if (menuItems.length === 0) { alert('Please add at least one menu item'); return; } setShowFinalReview(true); }}
              style={{ padding: '0.875rem', background: '#EA580C', border: 'none', borderRadius: '10px', color: '#FFF', fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#C2410C'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#EA580C'; }}>
              Review & Submit →
            </button>
          </div>
        </main>
      </div>
    );
  }

  function renderFinalReview() {
    const to12 = (v: string) => {
      const [h, m] = v.split(':').map(Number);
      const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
      const p = h >= 12 ? 'PM' : 'AM';
      return `${hr}:${String(m).padStart(2, '0')} ${p}`;
    };
    const openDays = DAYS.filter(d => !formData.operatingHours[d].closed);
    const filledSpecials = DAYS.filter(d => formData.dailySpecials[d]?.trim());
    const menuGrouped = menuItems.reduce<Record<string, MenuItem[]>>((a, i) => {
      const c = i.category || 'Uncategorized'; if (!a[c]) a[c] = []; a[c].push(i); return a;
    }, {});

    const card: React.CSSProperties = { background: '#FFF', borderRadius: '14px', padding: '1.5rem', border: '1px solid #E7E5E4' };
    const sectionTitle: React.CSSProperties = { fontSize: '0.6875rem', fontWeight: 700, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' };
    const field = (label: string, val: string) => val ? (
      <div key={label}>
        <div style={{ fontSize: '0.625rem', fontWeight: 700, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{label}</div>
        <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#1C1917' }}>{val}</div>
      </div>
    ) : null;
    const editBtn = (stepNum: number) => (
      <button onClick={() => goToStep(stepNum)}
        style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#EA580C', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
        Edit
      </button>
    );

    return (
      <div style={{ minHeight: '100vh', background: '#F5F0EB' }}>
        <header style={{ background: 'linear-gradient(135deg, #EA580C 0%, #9A3412 100%)', padding: '1.5rem', color: '#FFF' }}>
          <div style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
              {!logoError ? (
                <img src="/kaana-logo.png" alt="Ka'ana" style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '8px' }} onError={() => setLogoError(true)} />
              ) : (
                <div style={{ width: '36px', height: '36px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.125rem', fontWeight: 700 }}>K</div>
              )}
              <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>Ka&apos;ana</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.25rem', lineHeight: 1.3 }}>Review Your Submission</h1>
            <p style={{ fontSize: '0.875rem', opacity: 0.8, margin: 0 }}>Please verify all details before submitting.</p>
          </div>
        </header>

        <main style={{ maxWidth: '720px', margin: '0 auto', padding: '1.5rem 1rem 3rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            <div style={card}>
              <div style={sectionTitle}><span>Restaurant Details</span>{editBtn(1)}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1C1917', marginBottom: '0.75rem' }}>{formData.restaurantName}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
                {field('Cuisine', formData.cuisine)}
                {field('Theme', formData.theme)}
                {field('Phone', formData.phoneNumber)}
                {field('Address', formData.address)}
              </div>
            </div>

            <div style={card}>
              <div style={sectionTitle}><span>Story & Amenities</span>{editBtn(2)}</div>
              {formData.bio && <div style={{ fontSize: '0.875rem', color: '#57534E', lineHeight: 1.5, background: '#FAFAF9', padding: '0.875rem', borderRadius: '10px', marginBottom: formData.amenities.length > 0 ? '0.75rem' : 0 }}>{formData.bio}</div>}
              {formData.amenities.length > 0 && (
                <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                  {formData.amenities.map(id => {
                    const a = AMENITIES.find(x => x.id === id);
                    if (a) return <span key={id} style={{ padding: '0.25rem 0.625rem', background: '#FAFAF9', border: '1px solid #E7E5E4', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 500, color: '#57534E' }}>{a.icon} {a.label}</span>;
                    if (id.startsWith('custom-')) return <span key={id} style={{ padding: '0.25rem 0.625rem', background: '#FAFAF9', border: '1px solid #E7E5E4', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 500, color: '#57534E' }}>✦ {id.replace('custom-', '')}</span>;
                    return null;
                  })}
                </div>
              )}
            </div>

            {photos.length > 0 && (
              <div style={card}>
                <div style={sectionTitle}><span>Photos ({photos.length})</span>{editBtn(3)}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.5rem' }}>
                  {photos.map(p => (
                    <div key={p.id} style={{ aspectRatio: '4/3', borderRadius: '8px', overflow: 'hidden' }}>
                      <img src={p.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={card}>
              <div style={sectionTitle}><span>Online Presence</span>{editBtn(4)}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
                {field('Website', formData.websiteUrl)}
                {field('Facebook', formData.facebook)}
                {field('Instagram', formData.instagram)}
                {field('TikTok', formData.tiktok)}
                {field('Twitter / X', formData.twitter)}
              </div>
              {!formData.websiteUrl && !formData.facebook && !formData.instagram && !formData.tiktok && !formData.twitter && (
                <div style={{ fontSize: '0.8125rem', color: '#A8A29E', fontStyle: 'italic' }}>No social links added</div>
              )}
            </div>

            <div style={card}>
              <div style={sectionTitle}><span>Hours & Specials</span>{editBtn(5)}</div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.375rem', marginBottom: openDays.length > 0 ? '0.75rem' : 0 }}>
                {DAYS.map((d, i) => {
                  const h = formData.operatingHours[d];
                  return (
                    <div key={d} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
                      <span style={{ fontWeight: 700, color: h.closed ? '#A8A29E' : '#44403C', minWidth: '28px' }}>{DAY_SHORT[i]}</span>
                      {h.closed
                        ? <span style={{ color: '#A8A29E', fontStyle: 'italic' }}>Closed</span>
                        : <span style={{ color: '#57534E' }}>{to12(h.open)} – {to12(h.close)}</span>
                      }
                    </div>
                  );
                })}
              </div>
              {formData.happyHourEnabled && formData.happyHourDays.length > 0 && (
                <div style={{ padding: '0.625rem 0.875rem', background: '#FFF7ED', borderRadius: '8px', border: '1px solid #FED7AA', fontSize: '0.8125rem', color: '#EA580C', fontWeight: 600, marginBottom: filledSpecials.length > 0 ? '0.5rem' : 0 }}>
                  Happy Hour: {formData.happyHourDays.map(d => DAY_SHORT[DAYS.indexOf(d)]).join(', ')} · {to12(formData.happyHourStart)} – {to12(formData.happyHourEnd)}
                </div>
              )}
              {filledSpecials.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                  {filledSpecials.map(d => (
                    <span key={d} style={{ padding: '0.25rem 0.625rem', background: '#FAFAF9', border: '1px solid #E7E5E4', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, color: '#57534E' }}>
                      {DAY_SHORT[DAYS.indexOf(d)]}: {formData.dailySpecials[d]}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {formData.signatureDishes.length > 0 && (
              <div style={card}>
                <div style={sectionTitle}><span>Signature Dishes ({formData.signatureDishes.length})</span><button onClick={() => setShowFinalReview(false)} style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#EA580C', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Edit</button></div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {formData.signatureDishes.map((item, i) => (
                    <span key={i} style={{ padding: '0.375rem 0.75rem', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '9999px', fontSize: '0.8125rem', fontWeight: 600, color: '#EA580C' }}>★ {item}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={card}>
              <div style={sectionTitle}><span>Menu ({menuItems.length} items)</span><button onClick={() => setShowFinalReview(false)} style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#EA580C', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Edit</button></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {Object.entries(menuGrouped).map(([cat, items]) => (
                  <div key={cat}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EA580C', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', paddingBottom: '0.25rem', borderBottom: '1.5px solid #FED7AA' }}>{cat}</div>
                    {items.map((item, j) => (
                      <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', padding: '0.4375rem 0', borderBottom: j < items.length - 1 ? '1px solid #F5F5F4' : 'none' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1C1917' }}>{item.itemName}</span>
                          {item.description && <div style={{ fontSize: '0.75rem', color: '#78716C', marginTop: '0.0625rem', lineHeight: 1.3 }}>{item.description}</div>}
                        </div>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#EA580C', marginLeft: '1rem', whiteSpace: 'nowrap' }}>{item.price}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.875rem', marginTop: '1.5rem' }}>
            <button onClick={() => setShowFinalReview(false)}
              style={{ padding: '0.875rem', background: '#FFF', border: '1.5px solid #D6D3D1', borderRadius: '10px', color: '#78716C', fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer' }}>
              ← Back to Menu
            </button>
            <button onClick={handleFinalSubmit} disabled={isSaving}
              style={{ padding: '0.875rem', background: isSaving ? '#D6D3D1' : '#EA580C', border: 'none', borderRadius: '10px', color: '#FFF', fontSize: '0.9375rem', fontWeight: 700, cursor: isSaving ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
              onMouseEnter={e => { if (!isSaving) e.currentTarget.style.background = '#C2410C'; }}
              onMouseLeave={e => { if (!isSaving) e.currentTarget.style.background = '#EA580C'; }}>
              {isSaving ? 'Submitting...' : "Submit to Ka'ana →"}
            </button>
          </div>
        </main>
      </div>
    );
  }
}
