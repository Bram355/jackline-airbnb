# Jackline Airbnb Booking Platform

A modern Airbnb-style booking website for short-term apartment rentals in Nairobi, Kenya. The app allows visitors to browse available units, check dates, make reservations, and manage bookings through an admin dashboard with WhatsApp and CRM automation integrations.

## Overview

This project combines a React frontend with a Node.js backend to provide a complete booking experience for properties such as Ruby Apartments, Crown Z, and Tsavo Apartment. It is designed for local property management, lead capture, and automated follow-up workflows.

## Live Features

- Property browsing and listing cards
- Date-based availability checks
- Guest booking form with pricing calculation
- Booking confirmation workflow
- Local booking persistence in browser storage
- Admin dashboard for booking overview and management
- WhatsApp notification flow
- GHL contact and appointment integration
- n8n automation webhook support
- Meta Pixel purchase/lead event tracking
- Responsive design for desktop and mobile

## Properties Included

- Ruby Apartments - Unit 1 & 2, Mirema Drive
- Crown Z - Kamakis
- Tsavo Apartment - TRM Drive

Each unit includes pricing, guest limits, amenities, and photo galleries.

## Tech Stack

- Frontend: React 18 + Vite
- Styling: Tailwind CSS
- Icons: Lucide React
- Backend: Node.js + Express
- Automation: n8n, GoHighLevel (GHL), Meta Pixel
- Deployment: Vercel-ready frontend and Node backend setup

## Project Structure

```text
jackline-airbnb/
├── backend/
│   ├── services/
│   │   ├── ghlService.js
│   │   ├── metaService.js
│   │   └── n8nService.js
│   ├── package.json
│   └── server.js
├── public/
│   └── images/
├── src/
│   ├── AdminDashboard.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── n8n-workflows/
├── DEPLOYMENT-GUIDE.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
├── vite.config.js
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 18 or newer
- npm
- Git

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173

GHL_API_KEY=your_gohighlevel_api_key
GHL_LOCATION_ID=your_gohighlevel_location_id
GHL_CALENDAR_ID=your_gohighlevel_calendar_id

META_PIXEL_ID=your_meta_pixel_id
META_ACCESS_TOKEN=your_meta_access_token
META_VERIFY_TOKEN=your_meta_verify_token

N8N_WEBHOOK_URL=https://your-n8n-instance/webhook
```

Important:

- The app will still run without some integrations, but features like GHL booking sync, Meta events, and n8n workflows may be skipped or mocked when environment values are missing.
- The backend checks for these values at runtime and falls back gracefully when they are not configured.

## Running the App Locally

### Start the backend

```bash
cd backend
npm run dev
```

### Start the frontend

Open a second terminal and run:

```bash
npm run dev
```

The frontend is typically served on:

- http://localhost:5173

The backend API is usually available at:

- http://localhost:5000

## Useful API Endpoints

The backend provides these endpoints:

```text
GET /api/health
POST /api/bookings
GET /api/availability
GET /api/bookings/:contactId
POST /api/webhooks/ghl
GET /api/webhooks/meta
POST /api/webhooks/meta
GET /api/admin/stats
```

### Health Check

```bash
curl http://localhost:5000/api/health
```

## Booking Flow

The application flow is designed as follows:

1. A guest browses available apartments.
2. They choose a property and travel dates.
3. The app calculates the total stay cost.
4. The guest enters personal details and payment preference.
5. The booking is saved in local storage for demo usage.
6. A request is sent to the backend.
7. The backend creates a GHL contact and appointment.
8. The booking triggers n8n automation.
9. Meta conversion events are sent for analytics.
10. A WhatsApp confirmation message is prepared.

## Admin Dashboard

The project includes an admin dashboard in `src/AdminDashboard.jsx`.

It supports:

- booking overview
- recent booking activity
- search and filtering
- revenue and occupancy stats
- WhatsApp notification links
- CSV export of bookings

The dashboard reads bookings from local browser storage and can be expanded to a real backend data source later.

## Automation Integrations

### GoHighLevel (GHL)

The backend connects to GHL for:

- contact lookup/creation
- calendar appointment creation
- booking details updates
- WhatsApp messaging
- contact and appointment retrieval

### n8n

The app includes webhook automation hooks for:

- booking notifications
- lead capture
- Meta lead processing
- WhatsApp automation

### Meta Pixel

Meta integration sends purchase and lead event payloads to Facebook/Meta for campaigns and analytics.

## Production Build

To build the frontend for production:

```bash
npm run build
```

To run the backend in production mode:

```bash
cd backend
npm start
```

## Deployment

This app is set up for Vercel deployment with a `vercel.json` configuration and a Vite frontend.

### Recommended deployment flow

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Deploy the frontend.
4. Configure the backend environment variables in your deployment platform or hosting provider.
5. Test the booking, API, and webhook endpoints.

See [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) for more detailed deployment instructions.

## Notes and Important Caveats

This project is a strong property-booking starter, but a few parts are still designed for extension and production hardening:

- Booking availability checks are currently lightweight and may be simplified for demo use.
- Local storage is used for persistence in the browser; a real database should be added for production-scale management.
- Payment handling is integrated conceptually, but actual payment gateway production setup should be implemented before launch.
- Webhook security should be hardened with signature verification in production.

## Contact

- Email: kawirajackline97@gmail.com
- WhatsApp: +254717305945

## License

This project is for personal and business use in connection with the Jackline Airbnb property business. Please adapt the licensing to your preferred arrangement before public distribution.

## Summary

Jackline Airbnb is a polished rental booking website that blends a guest-facing property experience with a simple admin dashboard and marketing automation. It is well suited for local short-term rental operations and can be extended with a real database, payment processor, and production-grade CRM integrations for full deployment.

