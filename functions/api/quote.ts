// Spam protection functions (same as contact.ts)
interface SpamCheckResult {
  isSpam: boolean;
  reason?: string;
  score: number;
}

interface FormSubmissionData {
  [key: string]: any;
  ip?: string;
  userAgent?: string;
  timestamp?: number;
  referer?: string;
}

async function checkSpam(data: FormSubmissionData): Promise<SpamCheckResult> {
  let score = 0;
  const reasons: string[] = [];

  // Check honeypot fields
  const honeypotFields = ['website', 'url', 'company', 'address2'];
  for (const field of honeypotFields) {
    if (data[field] && data[field].trim() !== '') {
      return { isSpam: true, reason: 'Honeypot field filled', score: 100 };
    }
  }

  // Check timing (form filled too quickly)
  if (data.formTime && data.formTime < 3000) {
    score += 40;
    reasons.push('Form submitted too quickly');
  }

  // Check for suspicious patterns
  const allText = Object.values(data).join(' ').toLowerCase();
  const suspiciousPatterns = [
    /https?:\/\/[^\s]+/gi, // URLs
    /[A-Z]{5,}/g, // Excessive caps
    /[!]{3,}/g, // Multiple exclamation marks
    /\$\d+/g // Money amounts
  ];

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(allText)) {
      score += 20;
      reasons.push('Suspicious content pattern');
    }
  }

  // Check for spam keywords
  const spamKeywords = ['viagra', 'casino', 'poker', 'lottery', 'winner', 'free money', 'make money'];
  for (const keyword of spamKeywords) {
    if (allText.includes(keyword)) {
      score += 30;
      reasons.push(`Contains spam keyword: ${keyword}`);
    }
  }

  return {
    isSpam: score >= 50,
    reason: reasons.join('; '),
    score: Math.min(score, 100)
  };
}

// Turnstile verification
async function verifyTurnstile(token: string, clientIP: string, env: any): Promise<void> {
  const secretKey = env?.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    console.warn('Turnstile secret key not configured');
    return;
  }

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      secret: secretKey,
      response: token,
      remoteip: clientIP
    })
  });

  const result = await response.json();
  
  if (!result.success) {
    throw new Error(`Turnstile verification failed: ${result['error-codes']?.join(', ')}`);
  }
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Record<string, unknown> }) => {
  try {
    const formData = await request.json();
    const clientIP = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';

    // Enhanced spam protection
    const spamCheck = await checkSpam({
      ...formData,
      ip: clientIP,
      userAgent: request.headers.get('User-Agent') || '',
      referer: request.headers.get('Referer') || '',
      timestamp: Date.now()
    });

    if (spamCheck.isSpam) {
      console.log('Spam detected in quote form:', spamCheck.reason, 'Score:', spamCheck.score);
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Invalid submission detected. Please try again or contact us directly.' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Verify Turnstile if token provided
    if (formData.turnstileToken) {
      try {
        await verifyTurnstile(formData.turnstileToken, clientIP, env);
      } catch (turnstileError) {
        console.log('Turnstile verification failed:', turnstileError);
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Security verification failed. Please try again.' 
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    const requiredFields = ['email', 'phone', 'services', 'zip-code', 'time-of-day', 'document-title'];
    for (const field of requiredFields) {
      if (!formData[field]) {
        return new Response(JSON.stringify({ success: false, error: `Missing required field: ${field}` }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    const adminEmail: string = (env && (env as any).ADMIN_EMAIL) || 'info@notary911.com';
    const resendApiKey: string | undefined = env && (env as any).RESEND_API_KEY as string | undefined;

    if (!resendApiKey) {
      return new Response(JSON.stringify({ success: false, error: 'Server email configuration missing' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const quoteRef = `NQT-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`.toUpperCase();

    let formattedDate = 'Not specified';
    if ((formData as any)['preferred-date']) {
      const date = new Date((formData as any)['preferred-date']);
      formattedDate = date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    const adminEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">New Quote Request</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reference: ${quoteRef}</p>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1f2937; margin-top: 0;">Quote Request Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151; width: 150px;">Email:</td><td style="padding: 8px 0; color: #6b7280;"><a href="mailto:${(formData as any).email}" style="color: #3b82f6;">${(formData as any).email}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Phone:</td><td style="padding: 8px 0; color: #6b7280;"><a href="tel:${(formData as any).phone}" style="color: #3b82f6;">${(formData as any).phone}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Services:</td><td style="padding: 8px 0; color: #6b7280;">${(formData as any).services}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Preferred Date:</td><td style="padding: 8px 0; color: #6b7280;">${formattedDate}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Zip Code:</td><td style="padding: 8px 0; color: #6b7280;">${(formData as any)['zip-code']}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Time of Day:</td><td style="padding: 8px 0; color: #6b7280;">${(formData as any)['time-of-day']}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Document Title:</td><td style="padding: 8px 0; color: #6b7280;">${(formData as any)['document-title']}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">SMS Opt-in:</td><td style="padding: 8px 0; color: #6b7280;">${(formData as any)['sms-opt-in'] ? 'Yes' : 'No'}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Submitted:</td><td style="padding: 8px 0; color: #6b7280;">${new Date().toLocaleString()}</td></tr>
          </table>
        </div>
      </div>
    `;

    const clientEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">Thank You for Your Quote Request!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reference: ${quoteRef}</p>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Hello,</p>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Thank you for requesting a quote for <strong>${(formData as any).services}</strong> in the ${(formData as any)['zip-code']} area. We'll prepare a personalized quote and get back to you within 2 hours.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://notary911.com/book-appointment" style="background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Book Appointment Now</a>
          </div>
        </div>
      </div>
    `;

    const sendEmail = async (to: string, subject: string, html: string) => {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Notary911 <info@notary911.com>',
          to: [to],
          subject,
          html
        })
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Resend error: ${res.status} ${txt}`);
      }
    };

    await sendEmail(adminEmail, `New Quote Request - ${quoteRef}`, adminEmailContent);
    await sendEmail((formData as any).email, `Thank you for your quote request - ${quoteRef}`, clientEmailContent);

    return new Response(JSON.stringify({ success: true, quoteRef }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Quote form error:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to send email. Please try again or contact us directly.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
