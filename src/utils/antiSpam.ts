// Anti-spam utility functions for form protection
export interface SpamCheckResult {
  isSpam: boolean;
  reason?: string;
  score: number; // 0-100, higher = more likely spam
}

export interface FormSubmissionData {
  [key: string]: any;
  ip?: string;
  userAgent?: string;
  timestamp?: number;
  referer?: string;
}

// Spam keywords and patterns
const SPAM_KEYWORDS = [
  'viagra', 'cialis', 'casino', 'poker', 'lottery', 'winner', 'congratulations',
  'click here', 'free money', 'make money', 'work from home', 'get rich',
  'weight loss', 'diet pills', 'seo services', 'backlinks', 'increase traffic',
  'bitcoin', 'cryptocurrency', 'investment', 'trading', 'forex',
  'loan', 'credit', 'debt', 'refinance', 'mortgage',
  'pharmacy', 'prescription', 'medication', 'drugs',
  'dating', 'singles', 'hookup', 'adult', 'porn',
  'gambling', 'betting', 'sports betting', 'online casino'
];

const SPAM_PATTERNS = [
  /https?:\/\/[^\s]+/gi, // URLs
  /[A-Z]{3,}/g, // Excessive caps
  /[!]{2,}/g, // Multiple exclamation marks
  /\$\d+/g, // Money amounts
  /[0-9]{4,}/g, // Long number sequences
  /(.)\1{4,}/g, // Repeated characters
];

// Common spam email domains
const SPAM_EMAIL_DOMAINS = [
  'tempmail.com', '10minutemail.com', 'guerrillamail.com', 'mailinator.com',
  'throwaway.email', 'temp-mail.org', 'sharklasers.com', 'grr.la',
  'guerrillamailblock.com', 'pokemail.net', 'spam4.me', 'bccto.me'
];

// Rate limiting storage (in production, use Redis or database)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export class AntiSpam {
  private static readonly RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
  private static readonly MAX_SUBMISSIONS_PER_WINDOW = 3;
  private static readonly MIN_FORM_TIME = 5; // Minimum seconds to fill form
  private static readonly MAX_FORM_TIME = 30 * 60; // Maximum 30 minutes

  /**
   * Check if submission is spam based on multiple factors
   */
  static async checkSpam(data: FormSubmissionData): Promise<SpamCheckResult> {
    let score = 0;
    const reasons: string[] = [];

    // 1. Rate limiting check
    const rateLimitResult = this.checkRateLimit(data.ip || 'unknown');
    if (rateLimitResult.isSpam) {
      return rateLimitResult;
    }

    // 2. Honeypot check
    const honeypotResult = this.checkHoneypot(data);
    if (honeypotResult.isSpam) {
      return honeypotResult;
    }

    // 3. Content analysis
    const contentResult = this.analyzeContent(data);
    score += contentResult.score;
    if (contentResult.reasons.length > 0) {
      reasons.push(...contentResult.reasons);
    }

    // 4. Email validation
    const emailResult = this.validateEmail(data.email);
    score += emailResult.score;
    if (emailResult.reasons.length > 0) {
      reasons.push(...emailResult.reasons);
    }

    // 5. Timing validation
    const timingResult = this.validateTiming(data);
    score += timingResult.score;
    if (timingResult.reasons.length > 0) {
      reasons.push(...timingResult.reasons);
    }

    // 6. Pattern analysis
    const patternResult = this.analyzePatterns(data);
    score += patternResult.score;
    if (patternResult.reasons.length > 0) {
      reasons.push(...patternResult.reasons);
    }

    const isSpam = score >= 50; // Threshold for spam detection

    return {
      isSpam,
      reason: reasons.join('; '),
      score: Math.min(score, 100)
    };
  }

  /**
   * Check rate limiting
   */
  private static checkRateLimit(ip: string): SpamCheckResult {
    const now = Date.now();
    const key = `rate_limit_${ip}`;
    const existing = rateLimitStore.get(key);

    if (existing) {
      if (now < existing.resetTime) {
        if (existing.count >= this.MAX_SUBMISSIONS_PER_WINDOW) {
          return {
            isSpam: true,
            reason: 'Rate limit exceeded',
            score: 100
          };
        }
        existing.count++;
      } else {
        // Reset window
        rateLimitStore.set(key, { count: 1, resetTime: now + this.RATE_LIMIT_WINDOW });
      }
    } else {
      rateLimitStore.set(key, { count: 1, resetTime: now + this.RATE_LIMIT_WINDOW });
    }

    return { isSpam: false, score: 0 };
  }

  /**
   * Check honeypot fields
   */
  private static checkHoneypot(data: FormSubmissionData): SpamCheckResult {
    const honeypotFields = ['website', 'url', 'homepage', 'company', 'address2'];
    
    for (const field of honeypotFields) {
      if (data[field] && data[field].trim() !== '') {
        return {
          isSpam: true,
          reason: 'Honeypot field filled',
          score: 100
        };
      }
    }

    return { isSpam: false, score: 0 };
  }

  /**
   * Analyze content for spam indicators
   */
  private static analyzeContent(data: FormSubmissionData): { score: number; reasons: string[] } {
    let score = 0;
    const reasons: string[] = [];

    const textFields = ['name', 'message', 'documentTitle', 'serviceType'];
    const allText = textFields
      .map(field => data[field] || '')
      .join(' ')
      .toLowerCase();

    // Check for spam keywords
    for (const keyword of SPAM_KEYWORDS) {
      if (allText.includes(keyword)) {
        score += 20;
        reasons.push(`Contains spam keyword: ${keyword}`);
      }
    }

    // Check for excessive caps
    const capsRatio = (allText.match(/[A-Z]/g) || []).length / allText.length;
    if (capsRatio > 0.3) {
      score += 15;
      reasons.push('Excessive capitalization');
    }

    // Check for repeated characters
    for (const pattern of SPAM_PATTERNS) {
      const matches = allText.match(pattern);
      if (matches && matches.length > 2) {
        score += 10;
        reasons.push('Suspicious character patterns');
        break;
      }
    }

    return { score, reasons };
  }

  /**
   * Validate email address
   */
  private static validateEmail(email: string): { score: number; reasons: string[] } {
    let score = 0;
    const reasons: string[] = [];

    if (!email) {
      return { score: 0, reasons: [] };
    }

    // Check for valid email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      score += 30;
      reasons.push('Invalid email format');
    }

    // Check for spam domains
    const domain = email.split('@')[1]?.toLowerCase();
    if (domain && SPAM_EMAIL_DOMAINS.includes(domain)) {
      score += 50;
      reasons.push('Suspicious email domain');
    }

    // Check for disposable email patterns
    if (domain && (domain.includes('temp') || domain.includes('throwaway') || domain.includes('fake'))) {
      score += 25;
      reasons.push('Disposable email detected');
    }

    return { score, reasons };
  }

  /**
   * Validate form submission timing
   */
  private static validateTiming(data: FormSubmissionData): { score: number; reasons: string[] } {
    let score = 0;
    const reasons: string[] = [];

    if (data.timestamp) {
      const now = Date.now();
      const timeDiff = (now - data.timestamp) / 1000; // seconds

      if (timeDiff < this.MIN_FORM_TIME) {
        score += 40;
        reasons.push('Form submitted too quickly');
      }

      if (timeDiff > this.MAX_FORM_TIME) {
        score += 10;
        reasons.push('Form submitted after long delay');
      }
    }

    return { score, reasons };
  }

  /**
   * Analyze patterns in form data
   */
  private static analyzePatterns(data: FormSubmissionData): { score: number; reasons: string[] } {
    let score = 0;
    const reasons: string[] = [];

    // Check for suspiciously similar field values
    const fields = Object.values(data).filter(val => typeof val === 'string' && val.length > 2);
    const uniqueFields = new Set(fields);
    
    if (fields.length > 3 && uniqueFields.size < fields.length * 0.5) {
      score += 20;
      reasons.push('Repetitive field values');
    }

    // Check for gibberish in name field
    if (data.name) {
      const name = data.name.toLowerCase();
      const consonantRatio = (name.match(/[bcdfghjklmnpqrstvwxyz]/g) || []).length / name.length;
      if (consonantRatio > 0.7 && name.length > 8) {
        score += 15;
        reasons.push('Suspicious name pattern');
      }
    }

    return { score, reasons };
  }

  /**
   * Generate honeypot fields for forms
   */
  static generateHoneypotFields(): Array<{ name: string; type: string; style: string }> {
    return [
      { name: 'website', type: 'text', style: 'position: absolute; left: -9999px; opacity: 0;' },
      { name: 'url', type: 'text', style: 'position: absolute; left: -9999px; opacity: 0;' },
      { name: 'company', type: 'text', style: 'position: absolute; left: -9999px; opacity: 0;' },
      { name: 'address2', type: 'text', style: 'position: absolute; left: -9999px; opacity: 0;' }
    ];
  }

  /**
   * Clean up old rate limit entries
   */
  static cleanupRateLimit(): void {
    const now = Date.now();
    for (const [key, value] of rateLimitStore.entries()) {
      if (now > value.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }
}

// Clean up rate limit store every hour
setInterval(() => {
  AntiSpam.cleanupRateLimit();
}, 60 * 60 * 1000);
