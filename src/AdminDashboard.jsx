import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, DollarSign, Bell, Home, TrendingUp, Clock, CheckCircle, XCircle, Phone, Mail, Search, Filter, Download, Eye, Edit, Trash2, Plus, AlertCircle, MessageCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Owner WhatsApp number
  const OWNER_WHATSAPP = '+254717305945';

  // Units data
  const units = [
    { id: 'UNIT001', name: 'Ruby Apartments - Unit 1', location: 'Mirema Drive', price: 2000 },
    { id: 'UNIT002', name: 'Ruby Apartments - Unit 2', location: 'Mirema Drive', price: 2000 },
    { id: 'UNIT003', name: 'Crown Z - Unit 1', location: 'Kamakis', price: 2000 },
    { id: 'UNIT004', name: 'Tsavo Apartment', location: 'TRM Drive', price: 2000 },
  ];

  // Load bookings from storage
  useEffect(() => {
    loadBookings();
    const interval = setInterval(loadBookings, 5000); // Check for new bookings every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadBookings = async () => {
    try {
      const result = await window.storage.get('all_bookings', true);
      if (result) {
        const allBookings = JSON.parse(result.value);
        
        // Check for new bookings
        if (bookings.length > 0 && allBookings.length > bookings.length) {
          const newBooking = allBookings[allBookings.length - 1];
          if (newBooking.status === 'confirmed') {
            addNotification(newBooking);
            sendWhatsAppNotification(newBooking);
          }
        }
        
        setBookings(allBookings);
      } else {
        setBookings([]);
      }
    } catch (error) {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const addNotification = (booking) => {
    const notification = {
      id: Date.now(),
      type: 'new_booking',
      booking: booking,
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    setNotifications(prev => [notification, ...prev]);
  };

  const sendWhatsAppNotification = (booking) => {
    const message = `🔔 NEW BOOKING ALERT!

Booking ID: ${booking.id}
Unit: ${booking.unitName}
Guest: ${booking.userInfo.name}
Phone: ${booking.userInfo.phone}
Email: ${booking.userInfo.email}

Check-in: ${booking.checkIn}
Check-out: ${booking.checkOut}
Guests: ${booking.guests}
Total: KSh ${booking.totalPrice.toLocaleString()}

Payment: ${booking.paymentStatus === 'paid' ? '✅ PAID' : '⏳ Pending'}

View full details in your admin dashboard.`;

    // Open WhatsApp with pre-filled message
    const whatsappUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Calculate statistics
  const getStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7);
    
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
    const todayCheckIns = confirmedBookings.filter(b => b.checkIn === today);
    const todayCheckOuts = confirmedBookings.filter(b => b.checkOut === today);
    
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const monthRevenue = confirmedBookings
      .filter(b => b.checkIn.startsWith(thisMonth))
      .reduce((sum, b) => sum + b.totalPrice, 0);
    
    const currentGuests = confirmedBookings.filter(b => {
      const checkIn = new Date(b.checkIn);
      const checkOut = new Date(b.checkOut);
      const now = new Date();
      return now >= checkIn && now < checkOut;
    });

    return {
      totalBookings: bookings.length,
      confirmedBookings: confirmedBookings.length,
      cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
      pendingBookings: bookings.filter(b => b.status === 'pending').length,
      todayCheckIns: todayCheckIns.length,
      todayCheckOuts: todayCheckOuts.length,
      currentGuests: currentGuests.length,
      totalRevenue,
      monthRevenue,
      todayRevenue: todayCheckIns.reduce((sum, b) => sum + b.totalPrice, 0),
    };
  };

  // Get bookings by date range
  const getBookingsByDateRange = (days) => {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    
    return bookings.filter(b => {
      if (b.status !== 'confirmed') return false;
      const checkIn = new Date(b.checkIn);
      return checkIn >= startDate && checkIn <= endDate;
    });
  };

  // Filter bookings
  const getFilteredBookings = () => {
    let filtered = bookings;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(b => b.status === filterStatus);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(b => 
        b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.unitName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.userInfo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.userInfo.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.userInfo.phone.includes(searchTerm)
      );
    }
    
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  // Get unit availability
  const getUnitStatus = (unitId, date) => {
    const booking = bookings.find(b => 
      b.unitId === unitId && 
      b.status === 'confirmed' &&
      b.checkIn <= date && 
      b.checkOut > date
    );
    
    return booking ? 'booked' : 'available';
  };

  // Export to CSV
  const exportToCSV = () => {
    const csv = [
      ['Booking ID', 'Unit', 'Guest Name', 'Phone', 'Email', 'Check-in', 'Check-out', 'Guests', 'Total', 'Status', 'Payment', 'Created'],
      ...getFilteredBookings().map(b => [
        b.id,
        b.unitName,
        b.userInfo.name,
        b.userInfo.phone,
        b.userInfo.email,
        b.checkIn,
        b.checkOut,
        b.guests,
        b.totalPrice,
        b.status,
        b.paymentStatus,
        new Date(b.createdAt).toLocaleString(),
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const stats = getStats();

  // OVERVIEW TAB
  if (activeTab === 'overview') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-blue-100">Jackline's Airbnb Management</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative bg-blue-700 p-2 rounded-lg hover:bg-blue-800"
                >
                  <Bell size={24} />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>
                <a
                  href={`https://wa.me/${OWNER_WHATSAPP}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-green-500 px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2"
                >
                  <MessageCircle size={20} />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="fixed top-20 right-4 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Notifications</h3>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="divide-y divide-gray-200">
              {notifications.length === 0 ? (
                <p className="p-4 text-gray-600 text-center">No notifications</p>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className={`p-4 ${notif.read ? 'bg-white' : 'bg-blue-50'}`}>
                    <div className="flex items-start gap-3">
                      <Bell size={20} className="text-blue-600 mt-1" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">New Booking!</p>
                        <p className="text-sm text-gray-600">{notif.booking.unitName}</p>
                        <p className="text-sm text-gray-600">Guest: {notif.booking.userInfo.name}</p>
                        <p className="text-sm text-gray-600">Total: KSh {notif.booking.totalPrice.toLocaleString()}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(notif.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-4 overflow-x-auto">
              {['overview', 'bookings', 'calendar', 'revenue'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-6 border-b-2 font-medium transition-colors capitalize whitespace-nowrap ${
                    activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Revenue */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-100 p-3 rounded-lg">
                  <DollarSign className="text-green-600" size={24} />
                </div>
                <TrendingUp className="text-green-600" size={20} />
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Total Revenue</h3>
              <p className="text-3xl font-bold text-gray-900">KSh {stats.totalRevenue.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-2">All time</p>
            </div>

            {/* Month Revenue */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Calendar className="text-blue-600" size={24} />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">This Month</h3>
              <p className="text-3xl font-bold text-gray-900">KSh {stats.monthRevenue.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-2">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
            </div>

            {/* Total Bookings */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Home className="text-purple-600" size={24} />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Total Bookings</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
              <p className="text-sm text-green-600 mt-2">✓ {stats.confirmedBookings} confirmed</p>
            </div>

            {/* Current Guests */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-orange-100 p-3 rounded-lg">
                  <Users className="text-orange-600" size={24} />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Current Guests</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.currentGuests}</p>
              <p className="text-sm text-gray-500 mt-2">Staying now</p>
            </div>
          </div>

          {/* Today's Activity */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Today's Activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border-l-4 border-green-500 pl-4">
                <p className="text-gray-600 text-sm mb-1">Check-ins Today</p>
                <p className="text-2xl font-bold text-gray-900">{stats.todayCheckIns}</p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4">
                <p className="text-gray-600 text-sm mb-1">Check-outs Today</p>
                <p className="text-2xl font-bold text-gray-900">{stats.todayCheckOuts}</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <p className="text-gray-600 text-sm mb-1">Revenue Today</p>
                <p className="text-2xl font-bold text-gray-900">KSh {stats.todayRevenue.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Upcoming Bookings */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Upcoming Bookings (Next 7 Days)</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {getBookingsByDateRange(7).slice(0, 5).map(booking => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.unitName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.userInfo.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.checkIn}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">KSh {booking.totalPrice.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {getBookingsByDateRange(7).length === 0 && (
                <p className="text-center py-8 text-gray-600">No upcoming bookings in the next 7 days</p>
              )}
            </div>
          </div>

          {/* Quick Unit Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Current Unit Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {units.map(unit => {
                const today = new Date().toISOString().split('T')[0];
                const status = getUnitStatus(unit.id, today);
                const booking = bookings.find(b => 
                  b.unitId === unit.id && 
                  b.status === 'confirmed' &&
                  b.checkIn <= today && 
                  b.checkOut > today
                );
                
                return (
                  <div key={unit.id} className="border rounded-lg p-4">
                    <h3 className="font-bold text-gray-900 mb-2">{unit.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{unit.location}</p>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${
                      status === 'available' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {status === 'available' ? '✓ Available' : '✗ Booked'}
                    </div>
                    {booking && (
                      <p className="text-xs text-gray-600 mt-2">
                        Guest: {booking.userInfo.name}<br />
                        Until: {booking.checkOut}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // BOOKINGS TAB
  if (activeTab === 'bookings') {
    const filteredBookings = getFilteredBookings();
    
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">All Bookings</h1>
              <button onClick={() => setActiveTab('overview')} className="bg-blue-700 px-4 py-2 rounded-lg hover:bg-blue-800">
                ← Back to Overview
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters and Search */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by ID, guest, unit..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="all">All Bookings</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={exportToCSV}
                  className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <Download size={20} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredBookings.map(booking => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">{booking.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.unitName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.userInfo.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        <div>{booking.userInfo.phone}</div>
                        <div className="text-xs">{booking.userInfo.email}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.checkIn}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{booking.checkOut}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">KSh {booking.totalPrice.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                          booking.paymentStatus === 'refunded' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {booking.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredBookings.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600">No bookings found</p>
              </div>
            )}
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredBookings.length} of {bookings.length} total bookings
          </div>
        </div>
      </div>
    );
  }

  // CALENDAR TAB
  if (activeTab === 'calendar') {
    const getDaysInMonth = (date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const days = [];
      
      // Add empty cells for days before month starts
      for (let i = 0; i < firstDay.getDay(); i++) {
        days.push(null);
      }
      
      // Add all days in month
      for (let i = 1; i <= lastDay.getDate(); i++) {
        days.push(new Date(year, month, i));
      }
      
      return days;
    };

    const currentDate = new Date(selectedDate);
    const days = getDaysInMonth(currentDate);
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const changeMonth = (delta) => {
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() + delta);
      setSelectedDate(newDate.toISOString().split('T')[0]);
    };

    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Availability Calendar</h1>
              <button onClick={() => setActiveTab('overview')} className="bg-blue-700 px-4 py-2 rounded-lg hover:bg-blue-800">
                ← Back to Overview
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => changeMonth(-1)}
                className="bg-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                ← Previous
              </button>
              <h2 className="text-xl font-bold text-gray-900">{monthName}</h2>
              <button
                onClick={() => changeMonth(1)}
                className="bg-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                Next →
              </button>
            </div>

            {/* Legend */}
            <div className="flex gap-4 mb-6 justify-center">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-200 border border-green-400"></div>
                <span className="text-sm text-gray-700">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-200 border border-red-400"></div>
                <span className="text-sm text-gray-700">Booked</span>
              </div>
            </div>

            {/* Calendar for each unit */}
            {units.map(unit => (
              <div key={unit.id} className="mb-8">
                <h3 className="font-bold text-lg mb-4 text-gray-900">{unit.name} - {unit.location}</h3>
                
                <div className="grid grid-cols-7 gap-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center font-medium text-gray-600 text-sm py-2">
                      {day}
                    </div>
                  ))}
                  
                  {days.map((day, index) => {
                    if (!day) {
                      return <div key={index}></div>;
                    }
                    
                    const dateStr = day.toISOString().split('T')[0];
                    const status = getUnitStatus(unit.id, dateStr);
                    const isToday = dateStr === new Date().toISOString().split('T')[0];
                    
                    return (
                      <div
                        key={index}
                        className={`aspect-square flex items-center justify-center border rounded-lg text-sm ${
                          status === 'booked'
                            ? 'bg-red-100 border-red-300 text-red-900'
                            : 'bg-green-100 border-green-300 text-green-900'
                        } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
                      >
                        {day.getDate()}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // REVENUE TAB
  if (activeTab === 'revenue') {
    const monthlyRevenue = {};
    bookings.filter(b => b.status === 'confirmed').forEach(booking => {
      const month = booking.checkIn.slice(0, 7);
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + booking.totalPrice;
    });

    const months = Object.keys(monthlyRevenue).sort();

    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Revenue Reports</h1>
              <button onClick={() => setActiveTab('overview')} className="bg-blue-700 px-4 py-2 rounded-lg hover:bg-blue-800">
                ← Back to Overview
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-gray-600 text-sm font-medium mb-2">Total Revenue</h3>
              <p className="text-3xl font-bold text-green-600">KSh {stats.totalRevenue.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">All time</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-gray-600 text-sm font-medium mb-2">This Month</h3>
              <p className="text-3xl font-bold text-blue-600">KSh {stats.monthRevenue.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">{new Date().toLocaleDateString('en-US', { month: 'long' })}</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-gray-600 text-sm font-medium mb-2">Average Booking</h3>
              <p className="text-3xl font-bold text-purple-600">
                KSh {stats.confirmedBookings > 0 ? Math.round(stats.totalRevenue / stats.confirmedBookings).toLocaleString() : 0}
              </p>
              <p className="text-sm text-gray-500 mt-1">Per booking</p>
            </div>
          </div>

          {/* Monthly Breakdown */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Monthly Revenue</h2>
            <div className="space-y-3">
              {months.reverse().map(month => (
                <div key={month} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">
                    {new Date(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    KSh {monthlyRevenue[month].toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            
            {months.length === 0 && (
              <p className="text-center py-8 text-gray-600">No revenue data yet</p>
            )}
          </div>

          {/* Revenue by Unit */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Revenue by Unit</h2>
            <div className="space-y-3">
              {units.map(unit => {
                const unitRevenue = bookings
                  .filter(b => b.unitId === unit.id && b.status === 'confirmed')
                  .reduce((sum, b) => sum + b.totalPrice, 0);
                const unitBookings = bookings.filter(b => b.unitId === unit.id && b.status === 'confirmed').length;
                
                return (
                  <div key={unit.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900">{unit.name}</h3>
                        <p className="text-sm text-gray-600">{unit.location}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">KSh {unitRevenue.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">{unitBookings} bookings</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${stats.totalRevenue > 0 ? (unitRevenue / stats.totalRevenue * 100) : 0}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default AdminDashboard;