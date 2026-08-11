// backend/services/metaService.js
const axios = require('axios');

class MetaService {
  constructor(pixelId, accessToken) {
    this.pixelId = pixelId;
    this.accessToken = accessToken;
    this.baseUrl = 'https://graph.facebook.com/v18.0';
  }

  async sendEvent(eventData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.pixelId}/events`,
        {
          data: [eventData],
          access_token: this.accessToken
        }
      );
      return response.data;
    } catch (error) {
      console.error('Meta Event Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async sendPurchaseEvent({ email, phone, value, currency, bookingId }) {
    const event = {
      event_name: 'Purchase',
      event_time: Math.floor(Date.now() / 1000),
      user_data: {
        em: [email],
        ph: [phone]
      },
      custom_data: {
        currency: currency || 'USD',
        value: value,
        content_ids: [bookingId],
        content_type: 'product',
        num_items: 1
      },
      event_source_url: 'https://your-website.com/booking'
    };

    return this.sendEvent(event);
  }

  async sendLeadEvent({ email, phone, name, source }) {
    const event = {
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      user_data: {
        em: [email],
        ph: [phone],
        fn: [name]
      },
      custom_data: {
        lead_source: source || 'website'
      },
      event_source_url: 'https://your-website.com'
    };

    return this.sendEvent(event);
  }

  async sendBookingEvent({ email, phone, bookingId, totalAmount }) {
    const event = {
      event_name: 'Schedule',
      event_time: Math.floor(Date.now() / 1000),
      user_data: {
        em: [email],
        ph: [phone]
      },
      custom_data: {
        booking_id: bookingId,
        amount: totalAmount,
        currency: 'USD'
      }
    };

    return this.sendEvent(event);
  }
}

module.exports = (pixelId, accessToken) => {
  if (!pixelId || !accessToken) {
    console.warn('⚠️ Meta Pixel not configured - using mock service');
    return {
      sendEvent: async () => ({ success: true, mock: true }),
      sendPurchaseEvent: async () => ({ success: true, mock: true }),
      sendLeadEvent: async () => ({ success: true, mock: true }),
      sendBookingEvent: async () => ({ success: true, mock: true })
    };
  }
  return new MetaService(pixelId, accessToken);
};