# EmailJS Setup Guide for Notary911

This guide will help you set up EmailJS to handle contact form and booking form submissions for your Notary911 website.

## Prerequisites

1. **EmailJS Account**: Sign up at [emailjs.com](https://emailjs.com)
2. **Email Service**: Gmail, Outlook, or any SMTP service
3. **Domain Verification**: Verify your domain with EmailJS

## Step 1: Create EmailJS Account

1. Go to [emailjs.com](https://emailjs.com)
2. Sign up for a free account
3. Verify your email address

## Step 2: Add Email Service

1. In your EmailJS dashboard, go to **Email Services**
2. Click **Add New Service**
3. Choose your email provider:
   - **Gmail**: Use your Gmail account
   - **Outlook**: Use your Outlook/Hotmail account
   - **Custom SMTP**: For other email services

### Gmail Setup (Recommended)
1. Select **Gmail**
2. Click **Connect Account**
3. Sign in with your Gmail account
4. Grant permissions to EmailJS
5. Your service ID will be generated (save this)

## Step 3: Create Email Templates

### Contact Form Template

1. Go to **Email Templates** in your dashboard
2. Click **Create New Template**
3. Set up the template:

**Template ID**: `contact_template` (or your preferred name)

**Subject**: `New Contact Form Submission - {{contact_ref}}`

**Content**:
```html
<h2>New Contact Form Submission</h2>
<p><strong>Contact Reference:</strong> {{contact_ref}}</p>

<h3>Contact Information</h3>
<ul>
  <li><strong>Name:</strong> {{client_name}}</li>
  <li><strong>Email:</strong> {{client_email}}</li>
  <li><strong>Phone:</strong> {{client_phone}}</li>
  <li><strong>Service Type:</strong> {{service_type}}</li>
  <li><strong>Zip Code:</strong> {{zipcode}}</li>
  <li><strong>Requested Date:</strong> {{requested_date}}</li>
  <li><strong>SMS Opt-in:</strong> {{sms_optin}}</li>
</ul>

<h3>Document Details</h3>
<p><strong>Type of Documents:</strong></p>
<p>{{document_type}}</p>

{{#if message}}
<h3>Message</h3>
<p>{{message}}</p>
{{/if}}

<h3>Quick Actions</h3>
<p>
  <a href="{{reply_link}}">Reply to Client</a>
  | <a href="{{call_link}}">Call Client</a>
  | <a href="{{text_link}}">Text Client</a>
</p>

<hr>
<p><small>Submitted on {{submission_date}}</small></p>
```

### Booking Form Template

1. Create another template for booking forms
2. Set up the template:

**Template ID**: `booking_template` (or your preferred name)

**Subject**: `New Booking Request - {{booking_ref}}`

**Content**:
```html
<h2>New Notary Appointment Booking</h2>
<p><strong>Booking Reference:</strong> {{booking_ref}}</p>

<h3>Client Information</h3>
<ul>
  <li><strong>Name:</strong> {{client_name}}</li>
  <li><strong>Email:</strong> {{client_email}}</li>
  <li><strong>Phone:</strong> {{client_phone}}</li>
  <li><strong>Address:</strong> {{client_address}}</li>
</ul>

<h3>Service Details</h3>
<ul>
  <li><strong>Service Type:</strong> {{service_type}}</li>
  <li><strong>Document Type:</strong> {{document_types}}</li>
  <li><strong>Preferred Date:</strong> {{appointment_date}}</li>
  <li><strong>Preferred Time:</strong> {{appointment_time}}</li>
</ul>

{{#if notes}}
<h3>Notes</h3>
<p>{{notes}}</p>
{{/if}}

<h3>Quick Actions</h3>
<p>
  <a href="{{reply_link}}">Reply to Client</a>
</p>

<hr>
<p><small>Submitted on {{submission_date}}</small></p>
```

## Step 4: Configure Your Website

1. Open `src/lib/emailjs.ts`
2. Replace the placeholder values with your actual EmailJS credentials:

```typescript
// Replace these with your actual EmailJS credentials
const EMAILJS_SERVICE_ID = 'your_service_id'; // From Email Services
const EMAILJS_TEMPLATE_ID_CONTACT = 'your_contact_template_id'; // From Email Templates
const EMAILJS_TEMPLATE_ID_BOOKING = 'your_booking_template_id'; // From Email Templates
const EMAILJS_PUBLIC_KEY = 'your_public_key'; // From Account > API Keys
```

### Finding Your Credentials

1. **Service ID**: Email Services → Your service → Service ID
2. **Template IDs**: Email Templates → Your template → Template ID
3. **Public Key**: Account → API Keys → Public Key

## Step 5: Test Your Setup

1. Build and deploy your website:
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name notary911-redesign
   ```

2. Test the contact form on your live website
3. Check your email for the test submission
4. Verify all form fields are correctly populated

## Step 6: Domain Verification (Optional but Recommended)

1. In EmailJS dashboard, go to **Account** → **Security**
2. Add your domain: `notary911.org`
3. This prevents unauthorized use of your EmailJS account

## EmailJS Free Plan Limits

- **200 emails/month** (perfect for a notary business)
- **2 email services**
- **2 email templates**
- **1 user**

## Troubleshooting

### Common Issues

1. **"EmailJS not configured" warning**
   - Make sure you've updated all credentials in `src/lib/emailjs.ts`
   - Verify template IDs match exactly

2. **Emails not sending**
   - Check browser console for errors
   - Verify your email service is properly connected
   - Check spam folder

3. **Template variables not working**
   - Ensure template variable names match exactly
   - Check for typos in variable names

4. **CORS errors**
   - Make sure your domain is added to EmailJS security settings
   - Check that you're using the correct public key

### Testing Locally

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Open browser console to see any errors
3. Test form submission and check for success/error messages

## Security Best Practices

1. **Never expose your private key** (only public key is used)
2. **Verify your domain** in EmailJS security settings
3. **Use HTTPS** for your website
4. **Monitor email usage** in your EmailJS dashboard

## Upgrading EmailJS Plan

If you need more than 200 emails/month:
1. Go to EmailJS dashboard → **Pricing**
2. Choose a paid plan
3. Update your payment information

## Support

- **EmailJS Documentation**: [docs.emailjs.com](https://docs.emailjs.com)
- **EmailJS Support**: [support.emailjs.com](https://support.emailjs.com)
- **Community Forum**: [community.emailjs.com](https://community.emailjs.com)

## Next Steps

After setting up EmailJS:

1. **Test thoroughly** on both contact and booking forms
2. **Monitor email delivery** for the first few days
3. **Set up email forwarding** if needed
4. **Consider email templates** for client confirmations
5. **Track form submissions** in your EmailJS dashboard

Your Notary911 website is now ready to handle contact form submissions via EmailJS!
