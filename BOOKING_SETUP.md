# Booking System Setup Guide

This guide explains how to set up the email notifications and Google Calendar integration for the booking system.

## Overview

The booking system includes:
- ✅ **Booking Form**: Comprehensive form with validation (`/book-appointment`)
- ✅ **API Endpoint**: Handles form submissions (`/api/booking`)
- ✅ **Email Notifications**: Sends emails to admin and client
- ✅ **Google Calendar Integration**: Creates calendar events
- ✅ **Confirmation Page**: Thank you page with booking reference (`/booking-confirmation`)

## Required Environment Variables

Create a `.env` file in your project root with the following variables:

```env
# Email Service (using Resend)
RESEND_API_KEY=your_resend_api_key_here
ADMIN_EMAIL=your-admin-email@notary911.org

# Google Calendar Integration (optional)
GOOGLE_CALENDAR_WEBHOOK=your_calendar_webhook_url_here
```

## Email Setup with Resend

### 1. Create Resend Account
1. Go to [resend.com](https://resend.com)
2. Sign up for a free account (100 emails/day free tier)
3. Verify your domain or use their sandbox domain for testing

### 2. Get API Key
1. In Resend dashboard, go to "API Keys"
2. Create a new API key
3. Copy the key and add it to your `.env` file as `RESEND_API_KEY`

### 3. Configure Domain (Production)
1. Add your domain in Resend dashboard
2. Configure DNS records as instructed
3. Verify domain ownership

### Alternative Email Services

If you prefer a different email service, modify the `sendEmail` function in `/src/pages/api/booking.ts`:

#### Using EmailJS
```typescript
// Replace the sendEmail function with EmailJS integration
async function sendEmail({ to, subject, html }) {
  // EmailJS implementation
}
```

#### Using Nodemailer (if using Node.js server)
```typescript
import nodemailer from 'nodemailer';

async function sendEmail({ to, subject, html }) {
  const transporter = nodemailer.createTransporter({
    // Your SMTP configuration
  });
  
  await transporter.sendMail({
    from: 'bookings@notary911.org',
    to: to,
    subject: subject,
    html: html
  });
}
```

## Google Calendar Integration

### Option 1: Google Calendar API (Recommended)

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing one

2. **Enable Calendar API**
   - Go to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"

3. **Create Service Account**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Download the JSON key file

4. **Setup Calendar Access**
   - Share your Google Calendar with the service account email
   - Give "Make changes to events" permission

5. **Implement Calendar Integration**
   ```typescript
   // Add to your API endpoint
   import { google } from 'googleapis';
   
   const calendar = google.calendar({
     version: 'v3',
     auth: new google.auth.GoogleAuth({
       keyFile: 'path/to/service-account-key.json',
       scopes: ['https://www.googleapis.com/auth/calendar']
     })
   });
   ```

### Option 2: Calendar Webhook (Simpler)

Create a webhook service (like Zapier or Make.com) that:
1. Receives booking data via webhook
2. Creates Google Calendar event
3. Sends calendar invitation to client

Set the webhook URL as `GOOGLE_CALENDAR_WEBHOOK` in your `.env` file.

### Option 3: Manual Calendar Links (Fallback)

The system already generates Google Calendar links that users can click to add events manually. This works without any API setup.

## Testing the Booking System

### 1. Local Testing
1. Start your Astro dev server: `npm run dev`
2. Navigate to `/book-appointment`
3. Fill out and submit the form
4. Check console logs for email/calendar integration status

### 2. Email Testing
- Use Resend's sandbox domain for testing
- Check both admin and client email reception
- Verify email formatting and content

### 3. Form Validation
- Test all required field validations
- Test phone number formatting
- Test date restrictions (no past dates)
- Test successful submission flow

## Deployment Considerations

### Environment Variables in Production
Make sure to set environment variables in your hosting platform:

#### Vercel
```bash
vercel env add RESEND_API_KEY
vercel env add ADMIN_EMAIL
vercel env add GOOGLE_CALENDAR_WEBHOOK
```

#### Netlify
Add variables in: Site Settings > Environment Variables

#### Cloudflare Pages
Add variables in: Settings > Environment Variables

### CORS Configuration
If you encounter CORS issues, add appropriate headers to your API endpoint:

```typescript
const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type'
};
```

## Booking Workflow

1. **Client submits form** → Form data sent to `/api/booking`
2. **API processes request** → Validates data and generates booking reference
3. **Email notifications sent** → Admin receives new booking alert, client receives confirmation
4. **Calendar event created** → Tentative event added to Google Calendar
5. **Client redirected** → Confirmation page with booking reference
6. **Admin follows up** → Reviews booking and sends quote within 24 hours

## Customization Options

### Email Templates
Modify email content in `/src/pages/api/booking.ts`:
- `adminEmailContent`: Email sent to admin
- `clientEmailContent`: Confirmation email sent to client

### Booking Reference Format
Change the format in the `bookingRef` generation:
```typescript
const bookingRef = `NBK-${timestamp}-${random}`.toUpperCase();
```

### Service Types
Update service options in `/src/pages/book-appointment.astro`:
```typescript
const serviceTypes = [
  // Add or modify service types
];
```

### Time Slots
Modify available appointment times:
```typescript
const timeSlots = [
  // Add or modify time slots
];
```

## Troubleshooting

### Common Issues

1. **Emails not sending**
   - Check RESEND_API_KEY is correctly set
   - Verify domain configuration in Resend
   - Check console logs for API errors

2. **Form submission fails**
   - Check browser console for JavaScript errors
   - Verify API endpoint is accessible
   - Check form field names match API expectations

3. **Calendar integration not working**
   - Verify GOOGLE_CALENDAR_WEBHOOK is set
   - Check webhook service logs
   - Test manual calendar links as fallback

4. **Environment variables not loading**
   - Ensure `.env` file is in project root
   - Restart development server after adding variables
   - Check variable names match exactly

### Support
For additional help, check:
- [Resend Documentation](https://resend.com/docs)
- [Google Calendar API Documentation](https://developers.google.com/calendar/api)
- [Astro API Routes Documentation](https://docs.astro.build/en/core-concepts/endpoints/)
