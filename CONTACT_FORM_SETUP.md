# Contact Form Setup Guide

This guide explains how to set up the contact form system for Notary911, including form processing and email integration.

## Overview

The contact system includes:
- ✅ **Contact Page**: Professional contact form (`/contact`)
- ✅ **Success Page**: Thank you page after form submission (`/thank-you`)
- ✅ **API Endpoint**: Handles form submissions (`/api/contact`)
- ✅ **Email Integration**: Sends emails to info@notary911.org
- ✅ **SEO Optimization**: Complete schema markup and meta tags
- ✅ **Mobile Responsive**: Works perfectly on all devices

## Contact Form Features

### **Form Fields**
Based on the original [Notary911 contact page](https://notary911.org/contact/):

1. **Personal Information**
   - Name* (required)
   - Last* (required)
   - Email* (required)
   - Phone* (required)

2. **Service Details**
   - Type of Service Requested* (dropdown)
   - Zip-code for the address that you need our notary to travel to* (required)
   - Requested Date (optional)
   - Type of document(s) that need to be notarized or apostilled* (required)

3. **Additional Information**
   - Message (optional)
   - SMS Opt-in checkbox
   - Honeypot spam protection

### **Service Types Available**
- Concierge Notary Service
- Concierge Hospital Notary Service
- Apostille Service
- Concierge Notary + Apostille
- Certified Translation

## Email Setup with Resend

### 1. Create Resend Account
1. Go to [resend.com](https://resend.com)
2. Sign up for a free account (100 emails/day free tier)
3. Verify your domain or use their sandbox domain for testing

### 2. Get API Key
1. In Resend dashboard, go to "API Keys"
2. Create a new API key
3. Copy the key and add it to your environment variables

### 3. Configure Environment Variables

Create a `.env` file in your project root with:

```env
# Email Service (using Resend)
RESEND_API_KEY=your_resend_api_key_here
```

### 4. Configure Domain (Production)
1. Add your domain in Resend dashboard
2. Configure DNS records as instructed
3. Verify domain ownership

## Email Configuration

The contact form sends two emails:

### **Admin Email** (to info@notary911.org)
- Contact reference number
- Complete form data
- Quick action links (reply, call, text)
- Timestamp and submission details

### **Client Confirmation Email**
- Thank you message
- Inquiry reference number
- What to expect next
- Direct contact information
- Links to book appointment and view services

## Form Processing Flow

1. **Client submits form** → Form data sent to `/api/contact`
2. **API processes request** → Validates data and generates contact reference
3. **Email notifications sent** → Admin receives new inquiry alert, client receives confirmation
4. **Client redirected** → Success page with next steps
5. **Admin follows up** → Reviews inquiry and contacts client within 24 hours

## Testing the Contact System

### 1. Local Testing
1. Start your Astro dev server: `npm run dev`
2. Navigate to `/contact`
3. Fill out and submit the form
4. Check console logs for email integration status

### 2. Email Testing
- Use Resend's sandbox domain for testing
- Check both admin and client email reception
- Verify email formatting and content

### 3. Form Validation
- Test all required field validations
- Test phone number formatting
- Test date restrictions (no past dates)
- Test zip code validation
- Test successful submission flow

## Deployment Considerations

### Environment Variables in Production
Make sure to set environment variables in your hosting platform:

#### Vercel
```bash
vercel env add RESEND_API_KEY
```

#### Netlify
Add variables in: Site Settings > Environment Variables

#### Cloudflare Pages
Add variables in: Settings > Environment Variables

## Customization Options

### Email Templates
Modify email content in `/src/pages/api/contact.ts`:
- `adminEmailContent`: Email sent to admin
- `clientEmailContent`: Confirmation email sent to client

### Contact Reference Format
Change the format in the `contactRef` generation:
```typescript
const contactRef = `NCT-${timestamp}-${random}`.toUpperCase();
```

### Service Types
Update service options in `/src/pages/contact.astro`:
```typescript
const serviceTypes = [
  // Add or modify service types
];
```

## Security Features

- **Honeypot Protection**: Hidden field to catch spam bots
- **Form Validation**: Client and server-side validation
- **Rate Limiting**: Built into Resend API
- **Input Sanitization**: All form data is properly sanitized

## Troubleshooting

### Common Issues

1. **Emails not sending**
   - Check RESEND_API_KEY is set correctly
   - Verify domain is configured in Resend
   - Check console logs for error messages

2. **Form not submitting**
   - Check browser console for JavaScript errors
   - Verify all required fields are filled
   - Check network tab for API call status

3. **Styling issues**
   - Clear browser cache
   - Check for CSS conflicts
   - Verify Tailwind classes are applied

## Support

For technical support or questions about the contact form system, please refer to the Astro documentation or contact the development team.