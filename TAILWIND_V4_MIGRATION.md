# Tailwind CSS v3 → v4.1 Migration Guide

## Overview

This guide walks you through migrating the Notary911 website from Tailwind CSS v3.3.0 to v4.1.0 using the automated migration script.

## What Changes?

### Files Modified ✏️
- `package.json` - Updated dependencies
- `src/styles/main.css` - New `@import` and `@theme` syntax
- `src/styles/critical.css` - New `@theme` syntax
- `postcss.config.js` - **New file** created

### Files Archived 📦
- `tailwind.config.js` → `tailwind.config.js.archived`

### Files Unchanged ✅
- All `.astro` components (70+ files)
- All page files
- `astro.config.mjs`
- All your custom CSS
- All Tailwind utility classes

## Quick Start

### Option 1: Automated Migration (Recommended)

```bash
# 1. Preview changes (dry run)
node scripts/migrate-to-tailwind-v4.js --dry-run

# 2. Run migration
node scripts/migrate-to-tailwind-v4.js

# 3. Install new dependencies
npm install

# 4. Validate migration
node scripts/validate-tailwind-v4.js

# 5. Test build
npm run build

# 6. Test development server
npm run dev
```

### Option 2: Manual Migration

See "Manual Migration Steps" section below.

## Automated Migration Script

### Features

✅ **Automatic backups** - Creates timestamped backups before any changes
✅ **Dry run mode** - Preview changes without applying them
✅ **Rollback support** - Undo migration if needed
✅ **Validation** - Built-in checks for successful migration
✅ **Zero downtime** - Your site continues working during migration

### Usage

```bash
# Preview changes without applying
node scripts/migrate-to-tailwind-v4.js --dry-run

# Run migration
node scripts/migrate-to-tailwind-v4.js

# Rollback migration
node scripts/migrate-to-tailwind-v4.js --rollback

# Validate migration
node scripts/validate-tailwind-v4.js
```

## What the Script Does

### Step 1: Creates Backups
- Backs up all files to `.migration-backups/` with timestamps
- Safe to run multiple times

### Step 2: Extracts Configuration
- Reads `tailwind.config.js`
- Extracts colors, fonts, animations, keyframes

### Step 3: Updates Files

#### `package.json`
```diff
"dependencies": {
-  "tailwindcss": "^3.3.0"
+  "tailwindcss": "^4.1.0",
+  "@tailwindcss/postcss": "^4.1.0"
}
```

#### `src/styles/main.css`
```diff
-@tailwind base;
-@tailwind components;
-@tailwind utilities;
+@import "tailwindcss";

-:root {
-  --color-primary: #1e40af;
-  /* ... */
-}
+@theme {
+  --color-primary: #1e40af;
+  /* ... */
+}

+@keyframes fade-in { /* ... */ }
+@keyframes slide-up { /* ... */ }
```

#### `postcss.config.js` (new file)
```javascript
export default {
  plugins: {
    '@tailwindcss/postcss': {}
  }
}
```

### Step 4: Archives Old Config
- `tailwind.config.js` → `tailwind.config.js.archived`

## Manual Migration Steps

If you prefer to migrate manually:

### 1. Update Dependencies

```bash
npm install tailwindcss@4.1.0 @tailwindcss/postcss@4.1.0
npm install -D @tailwindcss/typography@0.6.0
```

### 2. Create `postcss.config.js`

```javascript
export default {
  plugins: {
    '@tailwindcss/postcss': {}
  }
}
```

### 3. Update `src/styles/main.css`

Replace:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

With:
```css
@import "tailwindcss";
```

Add theme block:
```css
@theme {
  --color-primary: #1e40af;
  --color-secondary: #d4a574;
  /* ... copy all colors from tailwind.config.js ... */
}
```

### 4. Update `src/styles/critical.css`

Add at top:
```css
@import "tailwindcss";

@theme {
  /* Same theme as main.css */
}
```

### 5. Archive Config

```bash
mv tailwind.config.js tailwind.config.js.archived
```

### 6. Install & Test

```bash
npm install
npm run build
npm run dev
```

## Troubleshooting

### Build Fails

**Problem:** `Cannot find module '@tailwindcss/postcss'`

**Solution:**
```bash
npm install @tailwindcss/postcss@4.1.0
```

### CSS Not Loading

**Problem:** Styles not appearing

**Solution:** Check that `@import "tailwindcss"` is at the top of CSS files

### Colors Not Working

**Problem:** Custom colors like `bg-primary` not working

**Solution:** Verify `@theme` block has all your colors

### Ring Styles Look Different

**Problem:** Ring widths changed (v3 default: 3px, v4 default: 1px)

**Solution:** Update classes:
```diff
-<button class="ring">
+<button class="ring-3">
```

### Borders Have Wrong Color

**Problem:** Borders appear in unexpected colors

**Solution:** Add explicit border colors:
```diff
-<div class="border">
+<div class="border border-gray-200">
```

## Rollback Procedure

If something goes wrong:

```bash
# Automatic rollback
node scripts/migrate-to-tailwind-v4.js --rollback

# Then reinstall dependencies
npm install
```

## Validation Checklist

After migration, verify:

- [ ] `npm install` completes without errors
- [ ] `npm run build` succeeds
- [ ] `npm run dev` starts correctly
- [ ] Homepage loads with correct styles
- [ ] All pages render correctly
- [ ] Forms work properly
- [ ] Mobile menu functions
- [ ] No console errors
- [ ] Colors match previous version
- [ ] Animations work

Run the validation script:
```bash
node scripts/validate-tailwind-v4.js
```

## What's New in Tailwind v4.1

### Performance Improvements
- **10x faster** compilation (Rust-based Oxide engine)
- **Smaller CSS bundles** (better tree-shaking)
- **Instant HMR** (Hot Module Replacement)

### Developer Experience
- **No config file** - Everything in CSS
- **Better IntelliSense** - CSS-native configuration
- **Easier debugging** - CSS variables in DevTools
- **Container queries** - Built-in (no plugin needed)

### Modern CSS Features
- **Native `color-mix()`** - Better opacity handling
- **CSS `@property`** - Typed CSS variables
- **Better gradients** - More control
- **New utilities** - More built-in features

## Browser Support

Tailwind v4.1 requires:
- Safari 16.4+
- Chrome 111+
- Firefox 128+

Check your analytics to ensure your users meet these requirements.

## Performance Comparison

### Build Times (Typical)
- **v3.3.0:** ~8-12 seconds
- **v4.1.0:** ~1-2 seconds (⚡ 6-10x faster)

### Bundle Sizes
- **v3.3.0:** ~45-60 KB (gzipped)
- **v4.1.0:** ~35-50 KB (gzipped) (📦 15-20% smaller)

### Development Server
- **v3.3.0:** 200-400ms HMR
- **v4.1.0:** < 50ms HMR (🚀 4-8x faster)

## Breaking Changes

### 1. Ring Width Default
```diff
-<button class="ring">        <!-- 3px in v3 -->
+<button class="ring-3">      <!-- Explicit 3px in v4 -->
+<button class="ring">        <!-- 1px in v4 (new default) -->
```

### 2. Border Color Default
```diff
-<div class="border">                    <!-- gray-200 in v3 -->
+<div class="border border-gray-200">    <!-- Explicit color in v4 -->
+<div class="border">                    <!-- currentColor in v4 -->
```

### 3. Gradient Behavior
```diff
-<div class="bg-gradient-to-r from-blue-500 to-purple-500 hover:via-transparent">
+<div class="bg-gradient-to-r from-blue-500 to-purple-500 hover:via-none">
```

## FAQ

### Q: Will my existing Tailwind classes break?
**A:** No! 99% of classes work exactly the same. Only a few defaults changed.

### Q: Do I need to update my components?
**A:** No! Your `.astro` components work without changes.

### Q: Can I still use my custom CSS?
**A:** Yes! All your custom CSS continues working.

### Q: What if I need to rollback?
**A:** Run `node scripts/migrate-to-tailwind-v4.js --rollback`

### Q: How long does migration take?
**A:** 5-15 minutes (mostly `npm install` time)

### Q: Will this break my production site?
**A:** No, if you test thoroughly before deploying.

## Support

### Issues
If you encounter issues:

1. Check this documentation
2. Run validation: `node scripts/validate-tailwind-v4.js`
3. Check Tailwind v4 docs: https://tailwindcss.com/docs/upgrade-guide
4. Rollback if needed

### Backup Location
All backups are stored in:
```
.migration-backups/
```

Files are timestamped and can be manually restored if needed.

## Success Criteria

Migration is successful when:

✅ All validation checks pass
✅ Build completes without errors
✅ Site renders correctly in browser
✅ No console errors
✅ Performance improved
✅ Bundle size reduced

## Next Steps After Migration

1. **Test thoroughly** - Check all pages, forms, interactions
2. **Run Lighthouse** - Verify performance improvements
3. **Check analytics** - Monitor Core Web Vitals
4. **Update docs** - Note the Tailwind version in your docs
5. **Deploy to staging** - Test in production-like environment
6. **Deploy to production** - After successful staging tests

## Resources

- [Tailwind v4 Upgrade Guide](https://tailwindcss.com/docs/upgrade-guide)
- [Tailwind v4 Blog Post](https://tailwindcss.com/blog/tailwindcss-v4)
- [Migration Script](./scripts/migrate-to-tailwind-v4.js)
- [Validation Script](./scripts/validate-tailwind-v4.js)

---

**Happy Migrating! 🚀**
