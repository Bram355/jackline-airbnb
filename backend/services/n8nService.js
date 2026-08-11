// backend/services/n8nService.js
const axios = require('axios');

class N8nService {
  constructor(webhookUrl) {
    this.webhookUrl = webhookUrl;
  }

  async triggerWorkflow(webhookPath, data) {
    try {
      if (!this.webhookUrl) {
        console.log('⚠️ n8n webhook not configured - skipping');
        return { success: true, mock: true };
      }

      const response = await axios.post(
        `${this.webhookUrl}/${webhookPath}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n Workflow Error:', error.message);
      // Don't fail the booking if n8n is down
      return { success: false, error: error.message };
    }
  }

  async triggerBookingWorkflow(bookingData) {
    return this.triggerWorkflow('booking', bookingData);
  }

  async triggerLeadCapture(leadData) {
    return this.triggerWorkflow('lead', leadData);
  }

  async triggerMetaLead(metaLeadData) {
    return this.triggerWorkflow('meta-lead', metaLeadData);
  }

  async triggerWhatsAppWorkflow(messageData) {
    return this.triggerWorkflow('whatsapp', messageData);
  }
}

module.exports = (webhookUrl) => {
  return new N8nService(webhookUrl);
};