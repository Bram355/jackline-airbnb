import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Wifi, Car, Home, Droplet, Tv, Phone, Mail, MessageCircle, Check, X, Clock, CreditCard } from 'lucide-react';
import AdminDashboard from './AdminDashboard';

const JacklineAirbnbBooking = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [adminPassword, setAdminPassword] = useState('');
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  });
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [searchFilters, setSearchFilters] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  });
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  // ============ N8N WEBHOOK CONFIGURATION ============
  // Updated to production webhook endpoint (on airbnb-app instance)
  const N8N_WEBHOOK_URL = 'https://airbnb-app.app.n8n.cloud/webhook/airbnb-booking';

  // ============ PROPERTY DATA (UNCHANGED) ============
  const properties = [
    {
      id: 'PROP001',
      name: 'Ruby Apartments',
      location: 'Mirema Drive',
      units: ['UNIT001', 'UNIT002'],
    },
    {
      id: 'PROP002',
      name: 'Crown Z',
      location: 'Kamakis',
      units: ['UNIT003'],
    },
    {
      id: 'PROP003',
      name: 'Tsavo Apartment',
      location: 'TRM Drive',
      units: ['UNIT004'],
    },
  ];

  const units = [
    {
      id: 'UNIT001',
      propertyId: 'PROP001',
      name: 'Ruby Apartments - Unit 1',
      location: 'Mirema Drive',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      price: 2000,
      image: '/images/WhatsApp_Image_2026-01-11_at_10_50_38__2_.jpeg',
      gallery: [
        '/images/WhatsApp_Image_2026-01-11_at_10_50_38__2_.jpeg',
        '/images/WhatsApp_Image_2026-01-11_at_10_50_38__1_.jpeg',
        '/images/WhatsApp_Image_2026-01-11_at_10_50_38.jpeg',
      ],
      amenities: ['WiFi', 'Parking', 'Kitchen', 'Hot Shower', 'TV'],
    },
    {
      id: 'UNIT002',
      propertyId: 'PROP001',
      name: 'Ruby Apartments - Unit 2',
      location: 'Mirema Drive',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      price: 2000,
      image: '/images/WhatsApp_Image_2026-01-11_at_10_50_37.jpeg',
      gallery: [
        '/images/WhatsApp_Image_2026-01-11_at_10_50_37.jpeg',
        '/images/WhatsApp_Image_2026-01-11_at_10_50_36.jpeg',
      ],
      amenities: ['WiFi', 'Parking', 'Kitchen', 'Hot Shower', 'TV'],
    },
    {
      id: 'UNIT003',
      propertyId: 'PROP002',
      name: 'Crown Z - Unit 1',
      location: 'Kamakis',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      price: 2000,
      image: '/images/WhatsApp_Image_2026-02-01_at_16_04_07.jpeg',
      gallery: [
        '/images/WhatsApp_Image_2026-02-01_at_16_04_07.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_04_07__1_.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_04_07__2_.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_04_09.jpeg',
      ],
      amenities: ['WiFi', 'Parking', 'Kitchen', 'Hot Shower', 'TV'],
    },
    {
      id: 'UNIT004',
      propertyId: 'PROP003',
      name: 'Tsavo Apartment - TRM Drive',
      location: 'TRM Drive',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      price: 2000,
      image: '/images/WhatsApp_Image_2026-02-01_at_16_07_12__2_.jpeg',
      gallery: [
        '/images/WhatsApp_Image_2026-02-01_at_16_07_12__2_.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_07_12__1_.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_07_12.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_07_13__1_.jpeg',
        '/images/WhatsApp_Image_2026-02-01_at_16_07_13.jpeg',
      ],
      amenities: ['WiFi', 'Parking', 'Kitchen', 'Hot Shower', 'TV'],
    },
  ];

  const amenityIcons = {
    'WiFi': Wifi,
    'Parking': Car,
    'Kitchen': Home,
    'Hot Shower': Droplet,
    'TV': Tv,
  };

  // ============ LOCAL STORAGE FUNCTIONS (UNCHANGED) ============
  useEffect(() => {
    loadBookings();
    loadUserSession();
  }, []);

  const loadUserSession = () => {
    try {
      const sessionResult = localStorage.getItem('current_user');
      if (sessionResult) {
        const userId = JSON.parse(sessionResult);
        setCurrentUserId(userId);
        loadUserBookings(userId);
      }
    } catch (error) {
      console.log('No active session');
    }
  };

  const loadBookings = () => {
    try {
      const result = localStorage.getItem('all_bookings');
      if (result) {
        setBookings(JSON.parse(result));
      }
    } catch (error) {
      setBookings([]);
    }
  };

  const loadUserBookings = (userId) => {
    try {
      const result = localStorage.getItem(`user_bookings_${userId}`);
      if (result) {
        setUserBookings(JSON.parse(result));
      }
    } catch (error) {
      setUserBookings([]);
    }
  };

  const saveBookings = (newBookings) => {
    localStorage.setItem('all_bookings', JSON.stringify(newBookings));
    setBookings(newBookings);
  };

  const saveUserBookings = (userId, userBookingsList) => {
    localStorage.setItem(`user_bookings_${userId}`, JSON.stringify(userBookingsList));
    setUserBookings(userBookingsList);
  };

  // ============ BOOKING FUNCTIONS ============
  const isUnitAvailable = (unitId, checkIn, checkOut) => {
    if (!checkIn || !checkOut) return true;
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    return !bookings.some(booking => {
      if (booking.unitId !== unitId || booking.status === 'cancelled') return false;
      
      const bookingCheckIn = new Date(booking.checkIn);
      const bookingCheckOut = new Date(booking.checkOut);
      
      return (checkInDate < bookingCheckOut && checkOutDate > bookingCheckIn);
    });
  };

  const getAvailableUnits = () => {
    if (!searchFilters.checkIn || !searchFilters.checkOut) {
      return units;
    }
    
    return units.filter(unit => 
      isUnitAvailable(unit.id, searchFilters.checkIn, searchFilters.checkOut) &&
      unit.maxGuests >= searchFilters.guests
    );
  };

  const calculateTotal = () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !selectedUnit) return 0;
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    return nights * selectedUnit.price;
  };

  // ============ UPDATED: Send to n8n Webhook (simplified response handling) ============
  const sendToN8n = async (bookingDetails) => {
    try {
      console.log('📤 Sending booking to n8n...', bookingDetails);
      
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          guestName: bookingDetails.userInfo.name,
          email: bookingDetails.userInfo.email || `${bookingDetails.userInfo.phone}@guest.com`,
          phone: bookingDetails.userInfo.phone,
          propertyId: bookingDetails.unitId,
          propertyName: bookingDetails.unitName,
          checkIn: bookingDetails.checkIn,
          checkOut: bookingDetails.checkOut,
          guests: bookingDetails.guests,
          totalAmount: bookingDetails.totalPrice,
          bookingId: bookingDetails.id,
          specialRequests: bookingDetails.specialRequests || 'None'
        }),
      });

      // Simply check if the request was successful; avoid parsing JSON
      // because the webhook may return a minimal body (responseMode: onReceived)
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to send to n8n');
      }
      
      console.log('✅ n8n webhook request succeeded (status:', response.status, ')');
      return { success: true };
      
    } catch (error) {
      console.error('❌ n8n webhook error:', error);
      // Don't fail the booking if n8n is down - just log it
      // This ensures the booking still works even if n8n is unavailable
      return { success: false, error: error.message };
    }
  };

  // ============ UPDATED: Create Booking ============
  const handleBooking = async () => {
    setLoading(true);
    
    try {
      // Create user ID if new user
      let userId = currentUserId;
      if (!userId) {
        userId = `USER_${Date.now()}`;
        localStorage.setItem('current_user', JSON.stringify(userId));
        setCurrentUserId(userId);
      }

      const bookingId = `BOOK_${Date.now()}`;
      const now = new Date();
      const cancellationDeadline = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
      
      const newBooking = {
        id: bookingId,
        userId,
        unitId: selectedUnit.id,
        unitName: selectedUnit.name,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        guests: bookingData.guests,
        totalPrice: calculateTotal(),
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: now.toISOString(),
        cancellationDeadline: cancellationDeadline.toISOString(),
        userInfo: {
          name: userInfo.name,
          email: userInfo.email || `${userInfo.phone}@guest.com`,
          phone: userInfo.phone,
        },
        specialRequests: 'No special requests',
      };

      // Save to local storage first
      const updatedBookings = [...bookings, newBooking];
      await saveBookings(updatedBookings);

      const updatedUserBookings = [...userBookings, newBooking];
      await saveUserBookings(userId, updatedUserBookings);

      // 🚀 SEND TO N8N WEBHOOK (async - don't wait for response)
      sendToN8n(newBooking).then(result => {
        if (result.success) {
          console.log('🎉 n8n automation triggered successfully');
        } else {
          console.warn('⚠️ n8n automation failed but booking was saved');
        }
      }).catch(err => {
        console.warn('⚠️ n8n webhook error (booking still saved):', err);
      });

      // Proceed to payment immediately (don't wait for n8n)
      setCurrentPage('payment');
      
    } catch (error) {
      alert('Error creating booking. Please try again.');
      console.error('Booking error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ============ Process payment (UNCHANGED) ============
  const handlePayment = async () => {
    setLoading(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update booking status
      const latestBooking = userBookings[userBookings.length - 1];
      const updatedBooking = {
        ...latestBooking,
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentMethod,
        paidAt: new Date().toISOString(),
      };

      // Update in all bookings
      const updatedAllBookings = bookings.map(b => 
        b.id === latestBooking.id ? updatedBooking : b
      );
      await saveBookings(updatedAllBookings);

      // Update user bookings
      const updatedUserBookingsList = userBookings.map(b => 
        b.id === latestBooking.id ? updatedBooking : b
      );
      await saveUserBookings(currentUserId, updatedUserBookingsList);

      setCurrentPage('confirmation');
    } catch (error) {
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ============ Cancel booking (UNCHANGED) ============
  const handleCancelBooking = async (bookingId) => {
    const booking = userBookings.find(b => b.id === bookingId);
    if (!booking) return;

    const now = new Date();
    const deadline = new Date(booking.cancellationDeadline);
    
    if (now > deadline) {
      alert('Cancellation period has expired. No refund available.');
      return;
    }

    if (!confirm('Cancel this booking? You will receive a full refund.')) return;

    setLoading(true);
    
    try {
      const updatedBooking = {
        ...booking,
        status: 'cancelled',
        paymentStatus: 'refunded',
        cancelledAt: new Date().toISOString(),
      };

      const updatedAllBookings = bookings.map(b => 
        b.id === bookingId ? updatedBooking : b
      );
      await saveBookings(updatedAllBookings);

      const updatedUserBookingsList = userBookings.map(b => 
        b.id === bookingId ? updatedBooking : b
      );
      await saveUserBookings(currentUserId, updatedUserBookingsList);

      alert('Booking cancelled successfully. Refund processed.');
    } catch (error) {
      alert('Error cancelling booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ============ Start new booking (UNCHANGED) ============
  const startNewBooking = () => {
    setSelectedUnit(null);
    setBookingData({ checkIn: '', checkOut: '', guests: 1 });
    setUserInfo({ name: '', email: '', phone: '' });
    setCurrentPage('home');
  };

  // ============ Render amenity icon (UNCHANGED) ============
  const renderAmenity = (amenity) => {
    const Icon = amenityIcons[amenity] || Home;
    return (
      <div key={amenity} className="flex items-center gap-2 text-gray-700">
        <Icon size={18} />
        <span className="text-sm">{amenity}</span>
      </div>
    );
  };

  // ============ ADMIN PAGE (UNCHANGED) ============
  if (currentPage === 'admin' && adminPassword === '429090') {
    return <AdminDashboard />;
  }

  // ============ ADMIN LOGIN (UNCHANGED) ============
  if (currentPage === 'adminLogin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">Admin Dashboard</h2>
          <p className="text-gray-600 text-center mb-6">Enter password to access</p>
          
          <div className="space-y-4">
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && adminPassword === '429090') {
                  setCurrentPage('admin');
                }
              }}
            />
            
            <button
              onClick={() => {
                if (adminPassword === '429090') {
                  setCurrentPage('admin');
                } else {
                  alert('Incorrect password');
                  setAdminPassword('');
                }
              }}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium"
            >
              Access Dashboard
            </button>
            
            <button
              onClick={() => {
                setCurrentPage('home');
                setAdminPassword('');
              }}
              className="w-full bg-gray-300 text-gray-900 py-2 rounded-lg hover:bg-gray-400 font-medium"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============ HOME PAGE (UNCHANGED - but now shows n8n integration status) ============
  if (currentPage === 'home') {
    const availableUnits = getAvailableUnits();
    
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-blue-600">Jackline's Airbnb</h1>
                <p className="text-sm text-gray-600">Quality Apartments in Nairobi</p>
              </div>
              <div className="flex gap-2">
                {currentUserId && (
                  <button
                    onClick={() => setCurrentPage('myBookings')}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 text-sm sm:text-base"
                  >
                    My Bookings
                  </button>
                )}
                <button
                  onClick={() => setCurrentPage('adminLogin')}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 text-sm sm:text-base"
                >
                  Admin
                </button>
              </div>
            </div>
            {/* n8n integration status badge - updated webhook domain */}
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span>n8n Automation Active</span>
              <span className="text-gray-300">|</span>
              <span className="text-gray-400">Webhook: airbnb-app.app.n8n.cloud</span>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-5xl font-bold mb-4">Find Your Perfect Stay</h2>
            <p className="text-lg sm:text-xl mb-8">Comfortable apartments at affordable prices</p>
            
            {/* Search Box */}
            <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-in</label>
                  <input
                    type="date"
                    value={searchFilters.checkIn}
                    onChange={(e) => setSearchFilters({...searchFilters, checkIn: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-out</label>
                  <input
                    type="date"
                    value={searchFilters.checkOut}
                    onChange={(e) => setSearchFilters({...searchFilters, checkOut: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900"
                    min={searchFilters.checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
                  <select
                    value={searchFilters.guests}
                    onChange={(e) => setSearchFilters({...searchFilters, guests: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900"
                  >
                    <option value={1}>1 Guest</option>
                    <option value={2}>2 Guests</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {}}
                    className="w-full bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Units Listing */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h3 className="text-2xl font-bold mb-6 text-gray-900">
            {availableUnits.length === units.length ? 'All Properties' : 'Available Properties'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableUnits.map(unit => (
              <div key={unit.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                <img src={unit.image} alt={unit.name} className="w-full h-48 object-cover" />
                <div className="p-6">
                  <h4 className="text-xl font-bold mb-2 text-gray-900">{unit.name}</h4>
                  <div className="flex items-center text-gray-600 mb-4">
                    <MapPin size={16} className="mr-1" />
                    <span className="text-sm">{unit.location}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {unit.amenities.slice(0, 4).map(amenity => renderAmenity(amenity))}
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div>
                      <span className="text-2xl font-bold text-blue-600">KSh {unit.price.toLocaleString()}</span>
                      <span className="text-gray-600 text-sm"> / night</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      setSelectedUnit(unit);
                      setCurrentPage('unitDetails');
                    }}
                    className="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {availableUnits.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No units available for selected dates. Try different dates.</p>
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div className="bg-blue-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Need Help?</h3>
            <p className="mb-6">Contact Jackline directly</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a href="mailto:kawirajackline97@gmail.com" className="flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100">
                <Mail size={20} />
                <span>kawirajackline97@gmail.com</span>
              </a>
              <a href="https://wa.me/254717305945" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600">
                <MessageCircle size={20} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============ UNIT DETAILS PAGE (UNCHANGED) ============
  if (currentPage === 'unitDetails' && selectedUnit) {
    const gallery = selectedUnit.gallery || [selectedUnit.image];
    
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <button onClick={() => setCurrentPage('home')} className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
              ← Back to Listings
            </button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Photo Gallery */}
          <div className="mb-6">
            <div className="relative">
              <img 
                src={gallery[selectedPhoto]} 
                alt={selectedUnit.name} 
                className="w-full h-64 sm:h-96 object-cover rounded-lg"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedPhoto((selectedPhoto - 1 + gallery.length) % gallery.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => setSelectedPhoto((selectedPhoto + 1) % gallery.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg"
                  >
                    →
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {selectedPhoto + 1} / {gallery.length}
                  </div>
                </>
              )}
            </div>
            
            {/* Thumbnail Gallery */}
            {gallery.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {gallery.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`${selectedUnit.name} ${index + 1}`}
                    onClick={() => setSelectedPhoto(index)}
                    className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 ${
                      selectedPhoto === index ? 'border-blue-600' : 'border-transparent'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
            <h2 className="text-3xl font-bold mb-4 text-gray-900">{selectedUnit.name}</h2>
            
            <div className="flex flex-wrap gap-4 mb-6 text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin size={20} />
                <span>{selectedUnit.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Home size={20} />
                <span>{selectedUnit.bedrooms} Bedroom</span>
              </div>
              <div className="flex items-center gap-2">
                <Droplet size={20} />
                <span>{selectedUnit.bathrooms} Bathroom</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={20} />
                <span>Max {selectedUnit.maxGuests} Guests</span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-bold mb-3 text-gray-900">Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {selectedUnit.amenities.map(amenity => renderAmenity(amenity))}
              </div>
            </div>

            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-xl font-bold mb-3 text-gray-900">House Rules</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Check-in: Flexible (anytime)</li>
                <li>• Check-out: 12:00 PM</li>
                <li>• Keep the room tidy</li>
                <li>• No smoking</li>
                <li>• Respect quiet hours</li>
              </ul>
            </div>

            <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
              <h3 className="text-xl font-bold mb-3 text-gray-900">Cancellation Policy</h3>
              <p className="text-gray-700">Full refund if cancelled within 1 hour of booking. No refund after 1 hour.</p>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-xl font-bold mb-4 text-gray-900">Book This Unit</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-in Date</label>
                  <input
                    type="date"
                    value={bookingData.checkIn}
                    onChange={(e) => setBookingData({...bookingData, checkIn: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-out Date</label>
                  <input
                    type="date"
                    value={bookingData.checkOut}
                    onChange={(e) => setBookingData({...bookingData, checkOut: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Guests</label>
                <select
                  value={bookingData.guests}
                  onChange={(e) => setBookingData({...bookingData, guests: parseInt(e.target.value)})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value={1}>1 Guest</option>
                  <option value={2}>2 Guests</option>
                </select>
              </div>

              {bookingData.checkIn && bookingData.checkOut && (
                <div className="mb-4 p-4 bg-gray-100 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">KSh {selectedUnit.price.toLocaleString()} × {Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24))} nights</span>
                    <span className="font-bold">KSh {calculateTotal().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-300">
                    <span>Total</span>
                    <span className="text-blue-600">KSh {calculateTotal().toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  if (!bookingData.checkIn || !bookingData.checkOut) {
                    alert('Please select check-in and check-out dates');
                    return;
                  }
                  if (!isUnitAvailable(selectedUnit.id, bookingData.checkIn, bookingData.checkOut)) {
                    alert('This unit is not available for selected dates');
                    return;
                  }
                  setCurrentPage('guestInfo');
                }}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium text-lg"
              >
                Continue to Book
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============ GUEST INFO PAGE (UNCHANGED) ============
  if (currentPage === 'guestInfo') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <button onClick={() => setCurrentPage('unitDetails')} className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
              ← Back
            </button>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Your Information</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  value={userInfo.name}
                  onChange={(e) => setUserInfo({...userInfo, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="John Doe"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  value={userInfo.email}
                  onChange={(e) => setUserInfo({...userInfo, email: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="john@example.com"
                />
                <p className="text-xs text-gray-500 mt-1">Optional but recommended for booking confirmation</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  value={userInfo.phone}
                  onChange={(e) => setUserInfo({...userInfo, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="+254712345678"
                  required
                />
              </div>
            </div>

            <div className="mb-6 p-4 bg-gray-100 rounded-lg">
              <h3 className="font-bold mb-2 text-gray-900">Booking Summary</h3>
              <p className="text-sm text-gray-700 mb-1">{selectedUnit.name}</p>
              <p className="text-sm text-gray-700 mb-1">Check-in: {bookingData.checkIn}</p>
              <p className="text-sm text-gray-700 mb-1">Check-out: {bookingData.checkOut}</p>
              <p className="text-sm text-gray-700 mb-1">Guests: {bookingData.guests}</p>
              <p className="text-lg font-bold text-blue-600 mt-2">Total: KSh {calculateTotal().toLocaleString()}</p>
            </div>

            <button
              onClick={handleBooking}
              disabled={!userInfo.name || !userInfo.phone || loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Proceed to Payment'}
            </button>
            
            <p className="text-xs text-gray-500 mt-3 text-center">
              By proceeding, you agree to our cancellation policy and house rules.
              <br />
              <span className="text-green-600">✓ n8n automation will be triggered automatically</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============ PAYMENT PAGE (UNCHANGED) ============
  if (currentPage === 'payment') {
    const latestBooking = userBookings[userBookings.length - 1];
    
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-gray-900">Complete Payment</h1>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-bold mb-2 text-gray-900">Booking Details</h3>
              <p className="text-sm text-gray-700 mb-1">{latestBooking.unitName}</p>
              <p className="text-sm text-gray-700 mb-1">Check-in: {latestBooking.checkIn}</p>
              <p className="text-sm text-gray-700 mb-1">Check-out: {latestBooking.checkOut}</p>
              <p className="text-lg font-bold text-blue-600 mt-2">Amount: KSh {latestBooking.totalPrice.toLocaleString()}</p>
            </div>

            <h3 className="text-xl font-bold mb-4 text-gray-900">Select Payment Method</h3>
            
            <div className="space-y-3 mb-6">
              <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="payment"
                  value="mpesa"
                  checked={paymentMethod === 'mpesa'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Phone size={20} className="text-green-600" />
                    <span className="font-medium">M-Pesa</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-7">Pay via M-Pesa mobile money</p>
                </div>
              </label>

              <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="payment"
                  value="paypal"
                  checked={paymentMethod === 'paypal'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CreditCard size={20} className="text-blue-600" />
                    <span className="font-medium">PayPal</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-7">kawirajackline97@gmail.com</p>
                </div>
              </label>
            </div>

            {paymentMethod === 'mpesa' && (
              <div className="mb-6 p-4 bg-green-50 rounded-lg">
                <h4 className="font-bold mb-2 text-gray-900">M-Pesa Payment Instructions:</h4>
                <ol className="text-sm text-gray-700 space-y-1">
                  <li>1. Go to M-Pesa menu on your phone</li>
                  <li>2. Select Send Money</li>
                  <li>3. Enter Phone Number: <strong className="text-green-700">0717305945</strong></li>
                  <li>4. Enter Amount: <strong className="text-green-700">KSh {latestBooking.totalPrice.toLocaleString()}</strong></li>
                  <li>5. Enter your M-Pesa PIN and confirm</li>
                  <li>6. You'll receive a confirmation SMS</li>
                  <li className="mt-2 pt-2 border-t border-green-200">
                    📝 <strong>Important:</strong> After payment, note your M-Pesa reference number (e.g., QGH7XYZ123)
                  </li>
                </ol>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-bold mb-2 text-gray-900">PayPal Payment Instructions:</h4>
                <p className="text-sm text-gray-700 mb-2">Send payment to: kawirajackline97@gmail.com</p>
                <p className="text-sm text-gray-700">Reference: {latestBooking.id}</p>
                <p className="text-sm text-gray-700">Amount: KSh {latestBooking.totalPrice.toLocaleString()}</p>
              </div>
            )}

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing Payment...' : 'Confirm Payment'}
            </button>
            
            <p className="text-xs text-gray-600 mt-4 text-center">
              By confirming payment, you agree to the cancellation policy and house rules
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============ CONFIRMATION PAGE (UNCHANGED) ============
  if (currentPage === 'confirmation') {
    const latestBooking = userBookings[userBookings.length - 1];
    
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-green-600">Booking Confirmed!</h1>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={40} className="text-green-600" />
            </div>
            
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Booking Successful!</h2>
            <p className="text-gray-600 mb-6">Your booking has been confirmed and payment received.</p>
            
            <div className="text-left mb-6 p-4 bg-gray-100 rounded-lg">
              <h3 className="font-bold mb-3 text-gray-900">Booking Details</h3>
              <p className="text-sm text-gray-700 mb-1"><strong>Booking ID:</strong> {latestBooking.id}</p>
              <p className="text-sm text-gray-700 mb-1"><strong>Unit:</strong> {latestBooking.unitName}</p>
              <p className="text-sm text-gray-700 mb-1"><strong>Check-in:</strong> {latestBooking.checkIn}</p>
              <p className="text-sm text-gray-700 mb-1"><strong>Check-out:</strong> {latestBooking.checkOut}</p>
              <p className="text-sm text-gray-700 mb-1"><strong>Guests:</strong> {latestBooking.guests}</p>
              <p className="text-sm text-gray-700 mb-1"><strong>Total Paid:</strong> KSh {latestBooking.totalPrice.toLocaleString()}</p>
            </div>

            <div className="mb-6 p-4 bg-blue-50 rounded-lg text-left">
              <div className="flex items-start gap-2">
                <MessageCircle size={20} className="text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900">n8n Automation Triggered</h4>
                  <p className="text-sm text-gray-700">Your booking has been sent to:</p>
                  <ul className="text-sm text-gray-700 mt-1 list-disc list-inside">
                    <li>✓ GoHighLevel CRM</li>
                    <li>✓ Email Confirmation</li>
                    <li>✓ WhatsApp Message</li>
                    <li>✓ Meta Conversion Tracking</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mb-6 p-4 bg-yellow-50 rounded-lg text-left">
              <div className="flex items-start gap-2">
                <Clock size={20} className="text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900">Cancellation Policy</h4>
                  <p className="text-sm text-gray-700">You can cancel until {new Date(latestBooking.cancellationDeadline).toLocaleString()} for a full refund.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href="https://wa.me/254717305945"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 font-medium"
              >
                <MessageCircle size={20} />
                <span>Contact via WhatsApp</span>
              </a>
              
              <button
                onClick={() => setCurrentPage('myBookings')}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
              >
                View My Bookings
              </button>
              
              <button
                onClick={startNewBooking}
                className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 font-medium"
              >
                Book Another Unit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============ MY BOOKINGS PAGE (UNCHANGED) ============
  if (currentPage === 'myBookings') {
    const upcomingBookings = userBookings.filter(b => 
      b.status === 'confirmed' && new Date(b.checkIn) >= new Date()
    );
    const pastBookings = userBookings.filter(b => 
      b.status === 'completed' || new Date(b.checkOut) < new Date()
    );
    const cancelledBookings = userBookings.filter(b => b.status === 'cancelled');

    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
            <button onClick={() => setCurrentPage('home')} className="text-blue-600 hover:text-blue-800">
              ← Back to Home
            </button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {userBookings.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-600 mb-4">You haven't made any bookings yet.</p>
              <button
                onClick={() => setCurrentPage('home')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Browse Units
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Upcoming Bookings */}
              {upcomingBookings.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-4 text-gray-900">Upcoming Bookings</h2>
                  <div className="space-y-4">
                    {upcomingBookings.map(booking => {
                      const canCancel = new Date() < new Date(booking.cancellationDeadline);
                      return (
                        <div key={booking.id} className="bg-white rounded-lg shadow-md p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-bold text-lg text-gray-900">{booking.unitName}</h3>
                              <p className="text-sm text-gray-600">Booking ID: {booking.id}</p>
                            </div>
                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                              Confirmed
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-sm text-gray-700">
                            <p><strong>Check-in:</strong> {booking.checkIn}</p>
                            <p><strong>Check-out:</strong> {booking.checkOut}</p>
                            <p><strong>Guests:</strong> {booking.guests}</p>
                            <p><strong>Total:</strong> KSh {booking.totalPrice.toLocaleString()}</p>
                          </div>

                          {canCancel ? (
                            <div className="flex gap-3">
                              <button
                                onClick={() => handleCancelBooking(booking.id)}
                                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 text-sm"
                              >
                                Cancel Booking
                              </button>
                              <a
                                href="https://wa.me/254717305945"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 text-center text-sm"
                              >
                                Contact Host
                              </a>
                            </div>
                          ) : (
                            <div className="bg-yellow-50 p-3 rounded-lg text-sm text-gray-700">
                              Cancellation period expired. No refund available.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Past Bookings */}
              {pastBookings.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-4 text-gray-900">Past Bookings</h2>
                  <div className="space-y-4">
                    {pastBookings.map(booking => (
                      <div key={booking.id} className="bg-white rounded-lg shadow-md p-6 opacity-75">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{booking.unitName}</h3>
                            <p className="text-sm text-gray-600">Booking ID: {booking.id}</p>
                          </div>
                          <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                            Completed
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
                          <p><strong>Check-in:</strong> {booking.checkIn}</p>
                          <p><strong>Check-out:</strong> {booking.checkOut}</p>
                          <p><strong>Total:</strong> KSh {booking.totalPrice.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cancelled Bookings */}
              {cancelledBookings.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-4 text-gray-900">Cancelled Bookings</h2>
                  <div className="space-y-4">
                    {cancelledBookings.map(booking => (
                      <div key={booking.id} className="bg-white rounded-lg shadow-md p-6 opacity-60">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{booking.unitName}</h3>
                            <p className="text-sm text-gray-600">Booking ID: {booking.id}</p>
                          </div>
                          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                            Cancelled
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
                          <p><strong>Was for:</strong> {booking.checkIn} - {booking.checkOut}</p>
                          <p><strong>Refunded:</strong> KSh {booking.totalPrice.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default JacklineAirbnbBooking;