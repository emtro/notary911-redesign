# Resend Implementation Guide - Complete Setup

## Overview
This guide will help you implement Resend email service for all 4 forms on your Notary911 website:
1. Contact Form (`/contact`)
2. Quote Form (`/quote`) 
3. Quick Quote Form (Homepage Hero)
4. Booking Form (`/book-appointment`)

## Step 1: Resend Account Setup

### 1.1 Create Resend Account
1. Go to [resend.com](https://resend.com)
2. Sign up for a free account (100 emails/day, 3,000 emails/month)
3. Verify your email address

### 1.2 Get API Key
1. In Resend dashboard, go to "API Keys"
2. Click "Create API Key"
3. Name it "Notary911 Production"
4. Copy the API key (starts with `re_`)

### 1.3 Add Domain (Required for Production)
1. In Resend dashboard, go to "Domains"
2. Click "Add Domain"
3. Enter `notary911.org`
4. Follow DNS verification steps:
   - Add TXT record: `resend._domainkey.notary911.org`
   - Add MX record: `feedback-smtp.us-east-1.amazonses.com`
   - Add CNAME record: `resend.notary911.org`

## Step 2: Environment Variables

### 2.1 Local Development (.env file)
Create `.env` in your project root:
```env
RESEND_API_KEY=re_your_actual_api_key_here
ADMIN_EMAIL=info@notary911.org
```

### 2.2 Cloudflare Pages Production
1. Go to your Cloudflare Pages dashboard
2. Select your `notary911-redesign` project
3. Go to "Settings" → "Environment Variables"
4. Add these variables:

**Production Environment:**
```
RESEND_API_KEY = re_your_actual_api_key_here
ADMIN_EMAIL = info@notary911.org
```

## Step 3: Install Resend Package

```bash
npm install resend
```

## Step 4: API Endpoints

The implementation creates these API endpoints:
- `/api/contact` - Handles contact form submissions
- `/api/quote` - Handles quote form submissions  
- `/api/booking` - Handles booking form submissions

## Step 5: Email Templates

Each form sends two emails:
1. **Admin Notification** - Sent to info@notary911.org with form details
2. **Client Confirmation** - Sent to the client with confirmation and next steps

## Step 6: Form Updates

All forms are updated to:
- Submit to their respective API endpoints
- Show loading states during submission
- Handle success/error responses
- Redirect to success pages

## Step 7: Testing

### 7.1 Local Testing
1. Start dev server: `npm run dev`
2. Test each form:
   - Contact form: `http://localhost:4321/contact`
   - Quote form: `http://localhost:4321/quote`
   - Quick quote: `http://localhost:4321/` (homepage hero)
   - Booking form: `http://localhost:4321/book-appointment`

### 7.2 Production Testing
1. Deploy to Cloudflare Pages
2. Test all forms on live site
3. Check Resend dashboard for email delivery
4. Verify emails arrive in your inbox

## Step 8: Monitoring

### 8.1 Resend Dashboard
- Monitor email delivery rates
- Check for failed deliveries
- View email logs and analytics

### 8.2 Cloudflare Pages Logs
- Check function logs for any errors
- Monitor API endpoint performance

## Troubleshooting

### Common Issues

1. **"Domain not verified" errors**
   - Complete domain verification in Resend
   - Wait 24-48 hours for DNS propagation

2. **API key not working**
   - Verify RESEND_API_KEY is set correctly
   - Check key has proper permissions

3. **Forms not submitting**
   - Check browser console for JavaScript errors
   - Verify API endpoints are accessible
   - Check Cloudflare Pages function logs

4. **Emails not arriving**
   - Check spam folder
   - Verify email addresses are correct
   - Check Resend dashboard for delivery status

## Cost Breakdown

- **Resend Free Tier**: 100 emails/day, 3,000 emails/month
- **Current Usage**: ~2-10 emails per form submission
- **Estimated Monthly Cost**: $0 (within free tier)

## Next Steps After Implementation

1. Set up Resend account and get API key
2. Add environment variables to Cloudflare Pages
3. Deploy the updated code
4. Test all forms thoroughly
5. Monitor email delivery in Resend dashboard

Your email system will be fully functional with professional email delivery once you complete these steps!
