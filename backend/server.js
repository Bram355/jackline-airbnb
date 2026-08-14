// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const bodyParser = require('body-parser');

const ghlService = require('./services/ghlService');
const metaService = require('./services/metaService');
// ✅ FIX: Import and instantiate n8nService with webhook URL
const n8nService = require('./services/n8nService')(process.env.N8N_WEBHOOK_URL);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize services
const ghl = new ghlService(
  process.env.GHL_API_KEY,
  process.env.GHL_LOCATION_ID
);

// ============ ROUTES ============

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'online', 
    timestamp: new Date().toISOString(),
    services: {
      ghl: !!process.env.GHL_API_KEY,
      meta: !!process.env.META_PIXEL_ID,
      n8n: !!process.env.N8N_WEBHOOK_URL
    }
  });
});

// ====== BOOKING ROUTES ======

// Create a new booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { 
      guestName, 
      email, 
      phone, 
      propertyId,
      checkIn,
      checkOut,
      guests,
      specialRequests,
      totalAmount
    } = req.body;

    // 1. Create or get contact in GHL
    let contact = await ghl.findOrCreateContact({
      firstName: guestName.split(' ')[0],
      lastName: guestName.split(' ').slice(1).join(' '),
      email: email,
      phone: phone
    });

    // 2. Check availability (mock for now - you'll connect to GHL calendar)
    const isAvailable = await ghl.checkAvailability(propertyId, checkIn, checkOut);
    
    if (!isAvailable) {
      return res.status(409).json({ 
        success: false, 
        message: 'Property not available for selected dates' 
      });
    }

    // 3. Create appointment in GHL
    const appointment = await ghl.createAppointment({
      contactId: contact.id,
      calendarId: process.env.GHL_CALENDAR_ID,
      startTime: new Date(checkIn).toISOString(),
      endTime: new Date(checkOut).toISOString(),
      title: `Booking: ${propertyId} - ${guestName}`,
      description: `Guests: ${guests}\nSpecial Requests: ${specialRequests || 'None'}`
    });

    // 4. Add custom fields to contact (booking details)
    await ghl.updateContact(contact.id, {
      customField: {
        booking_reference: appointment.id,
        property_id: propertyId,
        check_in: checkIn,
        check_out: checkOut,
        total_amount: totalAmount
      }
    });

    // 5. Trigger n8n workflow for automation
    await n8nService.triggerBookingWorkflow({
      bookingId: appointment.id,
      contactId: contact.id,
      guestName,
      email,
      phone,
      propertyId,
      checkIn,
      checkOut,
      totalAmount,
      appointmentData: appointment
    });

    // 6. Send Meta conversion event
    await metaService.sendPurchaseEvent({
      email,
      phone,
      value: totalAmount,
      currency: 'USD',
      bookingId: appointment.id
    });

    // 7. Send WhatsApp confirmation via GHL
    await ghl.sendWhatsAppMessage(
      contact.id,
      `🎉 Booking Confirmed!\n\nHello ${guestName},\n\nYour booking at ${propertyId} is confirmed.\n📅 Check-in: ${checkIn}\n📅 Check-out: ${checkOut}\n👥 Guests: ${guests}\n\nThank you for choosing us!`
    );

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        bookingId: appointment.id,
        contactId: contact.id,
        checkIn,
        checkOut,
        totalAmount
      }
    });

  } catch (error) {
    console.error('Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
});

// Check availability
app.get('/api/availability', async (req, res) => {
  try {
    const { propertyId, startDate, endDate } = req.query;
    
    const availability = await ghl.checkAvailability(propertyId, startDate, endDate);
    
    res.json({
      success: true,
      data: {
        propertyId,
        available: availability,
        startDate,
        endDate
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to check availability',
      error: error.message
    });
  }
});

// Get bookings for a contact
app.get('/api/bookings/:contactId', async (req, res) => {
  try {
    const { contactId } = req.params;
    const bookings = await ghl.getContactAppointments(contactId);
    
    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
});

// ====== WEBHOOK ROUTES ======

// GHL webhook receiver
app.post('/api/webhooks/ghl', async (req, res) => {
  try {
    const event = req.body;
    console.log('GHL Webhook Received:', event.type);
    
    // Verify webhook signature (implementation needed)
    // Process different event types
    switch(event.type) {
      case 'ContactCreated':
        await n8nService.triggerLeadCapture(event.data);
        break;
      case 'AppointmentCreated':
        // Handle new appointment
        break;
      case 'AppointmentUpdated':
        // Handle appointment updates
        break;
    }
    
    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Meta webhook verification
app.get('/api/webhooks/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  
  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Verification failed');
  }
});

// Meta webhook receiver
app.post('/api/webhooks/meta', async (req, res) => {
  try {
    const body = req.body;
    console.log('Meta Webhook Received:', body);
    
    // Process Meta events (lead ads, WhatsApp messages, etc.)
    if (body.entry) {
      for (const entry of body.entry) {
        if (entry.changes) {
          for (const change of entry.changes) {
            if (change.field === 'leadgen') {
              await n8nService.triggerMetaLead(change.value);
            }
          }
        }
      }
    }
    
    res.status(200).send('EVENT_RECEIVED');
  } catch (error) {
    console.error('Meta Webhook Error:', error);
    res.status(500).send('Error');
  }
});

// ====== ADMIN ROUTES ======

// Get dashboard stats
app.get('/api/admin/stats', async (req, res) => {
  try {
    const [contacts, appointments, messages] = await Promise.all([
      ghl.getContacts({ limit: 1 }),
      ghl.getAppointments({ limit: 1 }),
      ghl.getConversations({ limit: 1 })
    ]);
    
    res.json({
      success: true,
      data: {
        totalContacts: contacts.count || 0,
        totalBookings: appointments.count || 0,
        totalMessages: messages.count || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});