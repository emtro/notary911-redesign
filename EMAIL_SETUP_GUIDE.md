# Email Setup Guide - Resend Integration

## Problem Solved
Your contact and booking forms were only logging emails to the console instead of actually sending them. This has been fixed by implementing Resend, a reliable email service that works perfectly with Cloudflare Pages.

## What Was Changed
1. ✅ Updated `src/pages/api/contact.ts` to use Resend API
2. ✅ Updated `src/pages/api/booking.ts` to use Resend API  
3. ✅ Removed Gmail SMTP dependencies (incompatible with Cloudflare Workers)
4. ✅ Updated `wrangler.toml` with new environment variables

## Setup Instructions

### Step 1: Create Resend Account
1. Go to [resend.com](https://resend.com)
2. Sign up for a free account (100 emails/day free)
3. Verify your email address

### Step 2: Get Your API Key
1. In Resend dashboard, go to "API Keys"
2. Click "Create API Key"
3. Name it "Notary911 Production"
4. Copy the API key (starts with `re_`)

### Step 3: Add Domain (Required for Production)
1. In Resend dashboard, go to "Domains"
2. Click "Add Domain"
3. Enter `notary911.org`
4. Follow DNS verification steps:
   - Add TXT record: `resend._domainkey.notary911.org`
   - Add MX record: `feedback-smtp.us-east-1.amazonses.com`
   - Add CNAME record: `resend.notary911.org`

### Step 4: Configure Cloudflare Pages
1. Go to your Cloudflare Pages dashboard
2. Select your `notary911-redesign` project
3. Go to "Settings" → "Environment Variables"
4. Add these variables:

**Production Environment:**
```
RESEND_API_KEY = re_your_actual_api_key_here
ADMIN_EMAIL = info@notary911.org
```

### Step 5: Deploy and Test
1. Deploy your changes to Cloudflare Pages
2. Test the contact form at `https://notary911.org/contact`
3. Test the booking form at `https://notary911.org/book-appointment`
4. Check your email for notifications

## Alternative Solutions (if Resend doesn't work)

### Option 2: EmailJS (Client-side)
- Works entirely in the browser
- No server-side configuration needed
- Good for simple forms

### Option 3: Formspree
- Form handling service
- Easy setup, just change form action URL
- Free tier available

### Option 4: Netlify Forms (if switching to Netlify)
- Built-in form handling
- No additional setup required

## Troubleshooting

### If emails still don't send:
1. Check Cloudflare Pages logs for errors
2. Verify RESEND_API_KEY is set correctly
3. Ensure domain is verified in Resend
4. Check spam folder

### If you get "Domain not verified" errors:
1. Complete domain verification in Resend
2. Wait 24-48 hours for DNS propagation
3. Use a verified domain for testing

## Cost
- **Resend Free Tier**: 100 emails/day, 3,000 emails/month
- **Resend Pro**: $20/month for 50,000 emails
- **Current Usage**: Contact + booking forms = ~2-10 emails per submission

## Next Steps
1. Set up Resend account and get API key
2. Add environment variables to Cloudflare Pages
3. Deploy and test
4. Monitor email delivery in Resend dashboard

Your email system will be fully functional once you complete these steps!
