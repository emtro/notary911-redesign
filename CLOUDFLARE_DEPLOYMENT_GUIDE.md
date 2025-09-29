# Cloudflare Pages Deployment Guide

This guide will help you deploy your Notary911 website to Cloudflare Pages.

## Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Domain**: You need access to the `notary911.org` domain
3. **GitHub Repository**: Your code should be in a GitHub repository

## Deployment Methods

### Method 1: Direct Upload (Quickest)

1. **Build the project locally**:
   ```bash
   npm run build
   ```

2. **Go to Cloudflare Pages**:
   - Visit [dash.cloudflare.com](https://dash.cloudflare.com)
   - Navigate to "Pages" in the sidebar
   - Click "Create a project"

3. **Upload files**:
   - Choose "Upload assets"
   - Upload the entire `dist` folder
   - Set project name: `notary911-redesign`
   - Click "Deploy site"

### Method 2: Git Integration (Recommended)

1. **Connect GitHub**:
   - In Cloudflare Pages, click "Create a project"
   - Choose "Connect to Git"
   - Authorize Cloudflare to access your GitHub
   - Select your repository

2. **Configure build settings**:
   - **Framework preset**: Astro
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (leave empty)

3. **Environment variables**:
   - Go to Settings > Environment variables
   - Add the following variables:

   ```
   RESEND_API_KEY = your_resend_api_key_here
   NODE_VERSION = 18
   ```

4. **Deploy**:
   - Click "Save and Deploy"
   - Cloudflare will automatically build and deploy

## Domain Configuration

### 1. Custom Domain Setup

1. **Add custom domain**:
   - In your Pages project, go to "Custom domains"
   - Click "Set up a custom domain"
   - Enter: `notary911.org`

2. **DNS Configuration**:
   - Cloudflare will provide DNS records to add
   - Add a CNAME record:
     ```
     Type: CNAME
     Name: www
     Target: your-project.pages.dev
     ```

### 2. SSL Certificate

- Cloudflare automatically provides SSL certificates
- Enable "Always Use HTTPS" in SSL/TLS settings

## Environment Variables Setup

### Required Variables

Add these in Cloudflare Pages > Settings > Environment variables:

```env
# Email Service
RESEND_API_KEY=your_resend_api_key_here

# Node.js Version
NODE_VERSION=18

# Production Environment
NODE_ENV=production
```

### Getting Resend API Key

1. Go to [resend.com](https://resend.com)
2. Sign up for a free account
3. Create an API key
4. Copy the key and add it to Cloudflare Pages

## Build Configuration

Your project is already configured with:

- ✅ **Astro Cloudflare Adapter**: `@astrojs/cloudflare`
- ✅ **Build Script**: `npm run build`
- ✅ **Output Directory**: `dist`
- ✅ **Wrangler Configuration**: `wrangler.toml`

## Post-Deployment Checklist

### 1. Test Core Functionality
- [ ] Homepage loads correctly
- [ ] Contact form submits successfully
- [ ] Booking page works
- [ ] All service pages load
- [ ] Mobile responsiveness

### 2. Test Contact Form
- [ ] Fill out contact form
- [ ] Check email delivery to info@notary911.org
- [ ] Verify client confirmation email
- [ ] Test form validation

### 3. SEO & Performance
- [ ] Check page speed
- [ ] Verify meta tags
- [ ] Test structured data
- [ ] Check sitemap generation

### 4. Domain & SSL
- [ ] Custom domain works
- [ ] SSL certificate active
- [ ] HTTPS redirect working
- [ ] www redirect configured

## Troubleshooting

### Common Issues

1. **Build Failures**:
   - Check Node.js version (use 18)
   - Verify all dependencies are in package.json
   - Check build logs in Cloudflare dashboard

2. **Environment Variables**:
   - Ensure variables are set in production environment
   - Check variable names match exactly
   - Verify no extra spaces in values

3. **Contact Form Not Working**:
   - Verify RESEND_API_KEY is set
   - Check domain is configured in Resend
   - Test with a simple email first

4. **Domain Issues**:
   - Ensure DNS records are correct
   - Wait for DNS propagation (up to 24 hours)
   - Check SSL certificate status

### Build Logs

To view build logs:
1. Go to your Pages project
2. Click on a deployment
3. View "Build logs" tab

### Performance Optimization

Your site includes:
- ✅ **Image optimization** with Astro
- ✅ **CSS/JS compression** with astro-compress
- ✅ **Critical CSS inlining** with astro-critters
- ✅ **Sitemap generation** with @astrojs/sitemap

## Monitoring & Analytics

### Cloudflare Analytics
- Built-in analytics in Pages dashboard
- Real-time visitor data
- Performance metrics

### Additional Monitoring
Consider adding:
- Google Analytics
- Google Search Console
- Uptime monitoring

## Backup & Version Control

### Git Workflow
1. Make changes locally
2. Test with `npm run dev`
3. Commit to Git
4. Push to GitHub
5. Cloudflare auto-deploys

### Rollback
- Go to Pages dashboard
- Click on previous deployment
- Click "Rollback to this deployment"

## Support

For deployment issues:
1. Check Cloudflare Pages documentation
2. Review build logs
3. Test locally first
4. Contact Cloudflare support if needed

## Next Steps After Deployment

1. **Set up monitoring** for uptime and performance
2. **Configure backups** for your code repository
3. **Set up staging environment** for testing
4. **Monitor email delivery** and form submissions
5. **Regular security updates** for dependencies
