// backend/services/ghlService.js
const axios = require('axios');

class GHLService {
  constructor(apiKey, locationId) {
    this.apiKey = apiKey;
    this.locationId = locationId;
    this.baseUrl = 'https://rest.gohighlevel.com/v1';
  }

  async findOrCreateContact(contactData) {
    try {
      // Try to find existing contact by email
      const searchResponse = await axios.get(
        `${this.baseUrl}/contacts/lookup`,
        {
          params: {
            email: contactData.email,
            locationId: this.locationId
          },
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );

      if (searchResponse.data && searchResponse.data.contacts && searchResponse.data.contacts.length > 0) {
        return searchResponse.data.contacts[0];
      }

      // Create new contact
      const createResponse = await axios.post(
        `${this.baseUrl}/contacts/`,
        {
          ...contactData,
          locationId: this.locationId
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return createResponse.data.contact;
    } catch (error) {
      console.error('GHL Contact Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async createAppointment(appointmentData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/appointments/`,
        {
          ...appointmentData,
          locationId: this.locationId
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data.appointment;
    } catch (error) {
      console.error('GHL Appointment Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async updateContact(contactId, data) {
    try {
      const response = await axios.put(
        `${this.baseUrl}/contacts/${contactId}`,
        data,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data.contact;
    } catch (error) {
      console.error('GHL Update Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async sendWhatsAppMessage(contactId, templateName, templateData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/conversations/messages/`,
        {
          type: 'WhatsApp',
          contactId: contactId,
          templateName: templateName,
          templateData: templateData,
          locationId: this.locationId
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('GHL WhatsApp Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async checkAvailability(propertyId, startDate, endDate) {
    try {
      // This is a mock - implement with your actual calendar logic
      // For now, always return true
      return true;
      
      /* Real implementation:
      const response = await axios.get(
        `${this.baseUrl}/calendars/${process.env.GHL_CALENDAR_ID}/availability`,
        {
          params: {
            startDate,
            endDate,
            locationId: this.locationId
          },
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );
      return response.data.available;
      */
    } catch (error) {
      console.error('Availability Check Error:', error.message);
      return true; // Fallback to available
    }
  }

  async getContacts(params = {}) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/contacts/`,
        {
          params: { ...params, locationId: this.locationId },
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Get Contacts Error:', error.message);
      return { contacts: [], count: 0 };
    }
  }

  async getAppointments(params = {}) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/appointments/`,
        {
          params: { ...params, locationId: this.locationId },
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Get Appointments Error:', error.message);
      return { appointments: [], count: 0 };
    }
  }

  async getConversations(params = {}) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/conversations/`,
        {
          params: { ...params, locationId: this.locationId },
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Get Conversations Error:', error.message);
      return { conversations: [], count: 0 };
    }
  }

  async getContactAppointments(contactId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/contacts/${contactId}/appointments`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );
      return response.data.appointments;
    } catch (error) {
      console.error('Get Contact Appointments Error:', error.message);
      return [];
    }
  }
}

module.exports = GHLService;