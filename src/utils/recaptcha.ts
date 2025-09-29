// reCAPTCHA v3 integration for spam protection
export interface RecaptchaConfig {
  siteKey: string;
  secretKey: string;
  threshold: number; // 0.0 to 1.0, higher = more strict
}

export interface RecaptchaResult {
  success: boolean;
  score: number;
  action: string;
  challenge_ts: string;
  hostname: string;
  'error-codes'?: string[];
}

export class RecaptchaService {
  private static config: RecaptchaConfig = {
    siteKey: '', // Will be set from environment
    secretKey: '', // Will be set from environment
    threshold: 0.5 // Default threshold
  };

  /**
   * Initialize reCAPTCHA with configuration
   */
  static init(config: RecaptchaConfig): void {
    this.config = config;
  }

  /**
   * Load reCAPTCHA script dynamically
   */
  static loadScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }

      // Check if already loaded
      if (window.grecaptcha) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${this.config.siteKey}`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load reCAPTCHA script'));
      
      document.head.appendChild(script);
    });
  }

  /**
   * Execute reCAPTCHA v3 and get token
   */
  static async execute(action: string = 'submit'): Promise<string> {
    if (typeof window === 'undefined' || !window.grecaptcha) {
      throw new Error('reCAPTCHA not loaded');
    }

    try {
      const token = await window.grecaptcha.execute(this.config.siteKey, { action });
      return token;
    } catch (error) {
      console.error('reCAPTCHA execution failed:', error);
      throw new Error('reCAPTCHA execution failed');
    }
  }

  /**
   * Verify reCAPTCHA token on server side
   */
  static async verifyToken(token: string, action: string = 'submit'): Promise<RecaptchaResult> {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: this.config.secretKey,
        response: token,
        remoteip: '' // Will be set by server
      })
    });

    const result: RecaptchaResult = await response.json();
    
    // Check if verification was successful and score meets threshold
    if (!result.success || result.score < this.config.threshold) {
      throw new Error(`reCAPTCHA verification failed. Score: ${result.score}, Threshold: ${this.config.threshold}`);
    }

    // Verify action matches
    if (result.action !== action) {
      throw new Error(`reCAPTCHA action mismatch. Expected: ${action}, Got: ${result.action}`);
    }

    return result;
  }

  /**
   * Check if reCAPTCHA is available
   */
  static isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.grecaptcha;
  }
}

// Global type declaration for reCAPTCHA
declare global {
  interface Window {
    grecaptcha: {
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
      ready: (callback: () => void) => void;
    };
  }
}
