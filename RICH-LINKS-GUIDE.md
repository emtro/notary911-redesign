# Rich Link Previews - Complete Implementation Guide

## 🎯 What Are Rich Links?

Rich links (also called **link unfurling** or **Open Graph previews**) automatically display your logo, title, and description when someone shares your website link in:

- **Text Messages** (iMessage, SMS, WhatsApp, Telegram)
- **Social Media** (Facebook, Twitter, LinkedIn, Instagram)
- **Messaging Apps** (Slack, Discord, Teams)
- **Email Clients** (Gmail, Outlook, Apple Mail)

## 🚀 Current Implementation

Your website now has comprehensive rich link support with:

### ✅ **Open Graph Meta Tags**
```html
<meta property="og:title" content="Page Title | Notary911" />
<meta property="og:description" content="Professional mobile notary services..." />
<meta property="og:image" content="https://notary911.com/images/og-default.svg" />
<meta property="og:url" content="https://notary911.com/page-url" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Notary911" />
```

### ✅ **Twitter Card Support**
```html
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Page Title | Notary911" />
<meta name="twitter:description" content="Professional mobile notary services..." />
<meta name="twitter:image" content="https://notary911.com/images/og-default.svg" />
```

### ✅ **Business Information**
```html
<meta property="og:business:contact_data:street_address" content="123 Main Street, New York, NY 10001" />
<meta property="og:business:contact_data:locality" content="New York" />
<meta property="og:business:contact_data:region" content="NY" />
```

## 🖼️ **Open Graph Image**

### **Current Setup:**
- **File**: `/public/images/og-default.svg`
- **Dimensions**: 1200x630 pixels (optimal for all platforms)
- **Format**: SVG (scalable, small file size)
- **Content**: Notary911 logo with gradient background

### **How to Customize:**

1. **Edit the SVG**: Modify `/public/images/og-default.svg`
2. **Replace with JPG/PNG**: Use 1200x630 pixel images
3. **Page-specific images**: Pass `ogImage` prop to Layout component

```astro
<Layout 
  title="Page Title"
  description="Page description"
  ogImage="/images/custom-page-image.jpg"
/>
```

## 📱 **Platform-Specific Support**

### **iPhone/iMessage**
- ✅ **iMessage**: Shows rich preview with logo
- ✅ **Safari**: Displays Open Graph data
- ✅ **Share Sheet**: Includes image and description

### **Android**
- ✅ **SMS**: Rich previews in Google Messages
- ✅ **WhatsApp**: Shows image and description
- ✅ **Telegram**: Displays link preview

### **Social Media**
- ✅ **Facebook**: Large image preview
- ✅ **Twitter**: Summary card with large image
- ✅ **LinkedIn**: Professional preview
- ✅ **Instagram**: Link previews in stories/bio

## 🛠️ **Testing Your Rich Links**

### **1. Facebook Debugger**
- Visit: https://developers.facebook.com/tools/debug/
- Enter your URL
- Click "Debug" to see how Facebook sees your page

### **2. Twitter Card Validator**
- Visit: https://cards-dev.twitter.com/validator
- Enter your URL
- Preview how it will look on Twitter

### **3. LinkedIn Post Inspector**
- Visit: https://www.linkedin.com/post-inspector/
- Enter your URL
- See LinkedIn's preview

### **4. WhatsApp Test**
- Send your link in WhatsApp
- Check if rich preview appears

## 🎨 **Creating Custom Open Graph Images**

### **Option 1: Use the HTML Generator**
1. Open `og-image-generator.html` in browser
2. Right-click → Save image as...
3. Save as `og-default.jpg` in `/public/images/`

### **Option 2: Use the Node.js Script**
```bash
npm install canvas
node scripts/generate-og-image.js
```

### **Option 3: Design Tools**
- **Canva**: Use 1200x630 template
- **Figma**: Create custom design
- **Photoshop**: Design with exact dimensions

## 📊 **Best Practices**

### **Image Requirements:**
- **Size**: 1200x630 pixels (1.91:1 ratio)
- **Format**: JPG, PNG, or SVG
- **File Size**: Under 8MB
- **Content**: Include logo and key text

### **Title Requirements:**
- **Length**: 60 characters or less
- **Content**: Include brand name
- **Format**: "Page Title | Notary911"

### **Description Requirements:**
- **Length**: 150-160 characters
- **Content**: Compelling, action-oriented
- **Keywords**: Include relevant terms

## 🔧 **Advanced Customization**

### **Page-Specific Images**
```astro
<!-- For service pages -->
<Layout 
  ogImage="/images/services/mobile-notary-og.jpg"
  ogType="service"
/>

<!-- For location pages -->
<Layout 
  ogImage="/images/locations/manhattan-og.jpg"
  ogType="place"
/>
```

### **Dynamic Images**
```astro
<!-- Generate images based on content -->
const ogImage = `/images/og-${pageType}-${location}.jpg`;
```

## 🚨 **Common Issues & Solutions**

### **Issue**: Image not showing
**Solution**: 
- Check image URL is accessible
- Verify image dimensions (1200x630)
- Test with Facebook Debugger

### **Issue**: Wrong title/description
**Solution**:
- Check meta tags in page source
- Verify no duplicate meta tags
- Clear social media cache

### **Issue**: Slow loading
**Solution**:
- Optimize image file size
- Use WebP format for better compression
- Implement lazy loading

## 📈 **Analytics & Tracking**

### **Track Rich Link Performance**
- **Google Analytics**: Monitor social traffic
- **Facebook Insights**: Track link shares
- **Twitter Analytics**: Monitor card impressions

### **A/B Testing**
- Test different images
- Try different titles
- Experiment with descriptions

## 🎯 **Next Steps**

1. **Test Current Setup**: Use the debugging tools above
2. **Create Custom Images**: Design page-specific OG images
3. **Monitor Performance**: Track how rich links perform
4. **Optimize**: Based on analytics data

## 📞 **Support**

If you need help with rich link implementation:
- Check the debugging tools
- Test with different platforms
- Verify meta tags are correct
- Ensure images are accessible

---

**Remember**: Rich links are your first impression when someone shares your content. Make them count! 🚀
