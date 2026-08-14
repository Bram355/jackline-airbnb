// backend/services/ghlService.js
const axios = require('axios');

class GHLService {
  constructor(apiKey, locationId) {
    this.apiKey = apiKey;
    this.locationId = locationId;
    this.baseUrl = 'https://services.leadconnectorhq.com';
    this.headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'Version': '2021-07-28'
    };
  }

  async findOrCreateContact(contactData) {
    try {
      const searchResponse = await axios.post(
        `${this.baseUrl}/contacts/search`,
        {
          locationId: this.locationId,
          filters: [{ field: 'email', operator: 'eq', value: contactData.email }]
        },
        { headers: this.headers }
      );

      const contacts = searchResponse.data?.contacts || [];
      if (contacts.length > 0) {
        console.log('✅ Found existing GHL contact:', contacts[0].id);
        return contacts[0];
      }

      const createResponse = await axios.post(
        `${this.baseUrl}/contacts/`,
        {
          firstName: contactData.firstName || contactData.name?.split(' ')[0] || '',
          lastName: contactData.lastName || contactData.name?.split(' ').slice(1).join(' ') || '',
          email: contactData.email,
          phone: contactData.phone || '',
          locationId: this.locationId
        },
        { headers: this.headers }
      );

      console.log('✅ Created new GHL contact:', createResponse.data.contact?.id);
      return createResponse.data.contact;
    } catch (error) {
      console.error('❌ GHL Contact Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async createAppointment(appointmentData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/calendars/events/appointments`,
        {
          locationId: this.locationId,
          calendarId: appointmentData.calendarId || process.env.GHL_CALENDAR_ID,
          contactId: appointmentData.contactId,
          startTime: appointmentData.startTime,
          endTime: appointmentData.endTime,
          title: appointmentData.title || 'Airbnb Booking',
          description: appointmentData.description || '',
          appointmentStatus: 'new',
          ignoreDateRange: true,
          ignoreFreeSlotValidation: true,
          toNotify: true
        },
        { headers: this.headers }
      );
      console.log('✅ GHL appointment created:', response.data.id);
      return response.data;
    } catch (error) {
      console.error('❌ GHL Appointment Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async updateContact(contactId, data) {
    try {
      const response = await axios.put(
        `${this.baseUrl}/contacts/${contactId}`,
        data,
        { headers: this.headers }
      );
      return response.data.contact;
    } catch (error) {
      console.error('❌ GHL Update Error:', error.response?.data || error.message);
      return null;
    }
  }

  async sendWhatsAppMessage(contactId, message) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/conversations/sms`,
        {
          contactId: contactId,
          message: message,
          type: 'SMS'
        },
        { headers: this.headers }
      );
      console.log('✅ WhatsApp message sent');
      return response.data;
    } catch (error) {
      console.error('❌ GHL WhatsApp Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async getContacts(params = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/contacts/search`,
        {
          locationId: this.locationId,
          pageLimit: params.limit || 10,
          ...params
        },
        { headers: this.headers }
      );
      return {
        contacts: response.data.contacts || [],
        count: response.data.total || 0
      };
    } catch (error) {
      console.error('❌ Get Contacts Error:', error.message);
      return { contacts: [], count: 0 };
    }
  }

  async getAppointments(params = {}) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/calendars/events/appointments`,
        {
          params: {
            locationId: this.locationId,
            start: params.start,
            end: params.end,
            limit: params.limit || 10
          },
          headers: this.headers
        }
      );
      return response.data;
    } catch (error) {
      console.error('❌ Get Appointments Error:', error.message);
      return { appointments: [], count: 0 };
    }
  }

  async getConversations(params = {}) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/conversations/`,
        {
          params: { locationId: this.locationId, ...params },
          headers: this.headers
        }
      );
      return response.data;
    } catch (error) {
      console.error('❌ Get Conversations Error:', error.message);
      return { conversations: [], count: 0 };
    }
  }

  async getContactAppointments(contactId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/contacts/${contactId}/appointments`,
        { headers: this.headers }
      );
      return response.data.appointments || [];
    } catch (error) {
      console.error('❌ Get Contact Appointments Error:', error.message);
      return [];
    }
  }

  async checkAvailability(propertyId, startDate, endDate) {
    try {
      return true;
    } catch (error) {
      console.error('❌ Availability Check Error:', error.message);
      return true;
    }
  }
}

module.exports = GHLService;