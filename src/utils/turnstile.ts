// Cloudflare Turnstile integration for spam protection
export interface TurnstileConfig {
  siteKey: string;
  secretKey: string;
}

export interface TurnstileResult {
  success: boolean;
  'error-codes'?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
}

export class TurnstileService {
  private static config: TurnstileConfig = {
    siteKey: '', // Will be set from environment
    secretKey: '' // Will be set from environment
  };

  /**
   * Initialize Turnstile with configuration
   */
  static init(config: TurnstileConfig): void {
    this.config = config;
  }

  /**
   * Load Turnstile script dynamically
   */
  static loadScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }

      // Check if already loaded
      if (window.turnstile) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Turnstile script'));
      
      document.head.appendChild(script);
    });
  }

  /**
   * Render Turnstile widget
   */
  static render(container: string | HTMLElement, options: {
    sitekey: string;
    callback?: (token: string) => void;
    'error-callback'?: (error: string) => void;
    'expired-callback'?: () => void;
    'timeout-callback'?: () => void;
    theme?: 'light';
    size?: 'normal' | 'compact';
    tabindex?: number;
    'response-field'?: boolean;
    'response-field-name'?: string;
    'retry-interval'?: number;
    'retry-timeout'?: number;
  }): string {
    if (typeof window === 'undefined' || !window.turnstile) {
      throw new Error('Turnstile not loaded');
    }

    return window.turnstile.render(container, options);
  }

  /**
   * Get Turnstile response token
   */
  static getResponse(widgetId?: string): string {
    if (typeof window === 'undefined' || !window.turnstile) {
      throw new Error('Turnstile not loaded');
    }

    return window.turnstile.getResponse(widgetId);
  }

  /**
   * Reset Turnstile widget
   */
  static reset(widgetId?: string): void {
    if (typeof window === 'undefined' || !window.turnstile) {
      return;
    }

    window.turnstile.reset(widgetId);
  }

  /**
   * Remove Turnstile widget
   */
  static remove(widgetId: string): void {
    if (typeof window === 'undefined' || !window.turnstile) {
      return;
    }

    window.turnstile.remove(widgetId);
  }

  /**
   * Verify Turnstile token on server side
   */
  static async verifyToken(token: string, clientIP?: string): Promise<TurnstileResult> {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: this.config.secretKey,
        response: token,
        remoteip: clientIP || ''
      })
    });

    const result: TurnstileResult = await response.json();
    
    if (!result.success) {
      throw new Error(`Turnstile verification failed: ${result['error-codes']?.join(', ')}`);
    }

    return result;
  }

  /**
   * Check if Turnstile is available
   */
  static isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.turnstile;
  }

  /**
   * Get site key
   */
  static getSiteKey(): string {
    return this.config.siteKey;
  }
}

// Global type declaration for Turnstile
declare global {
  interface Window {
    turnstile: {
      render: (container: string | HTMLElement, options: any) => string;
      getResponse: (widgetId?: string) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}
