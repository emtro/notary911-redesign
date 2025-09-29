// Spam protection functions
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

// Simple spam detection (in production, use more sophisticated methods)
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
      console.log('Spam detected:', spamCheck.reason, 'Score:', spamCheck.score);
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

    const requiredFields = ['name', 'email', 'serviceType', 'zipcode'];
    for (const field of requiredFields) {
      if (!formData[field]) {
        return new Response(JSON.stringify({ success: false, error: `Missing required field: ${field}` }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    const adminEmail: string = (env && (env as any).ADMIN_EMAIL) || 'info@notary911.com';
    const resendApiKey: string | undefined = env && (env as any).RESEND_API_KEY;

    if (!resendApiKey) {
      return new Response(JSON.stringify({ success: false, error: 'Server email configuration missing' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const contactRef = `NCT-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`.toUpperCase();

    let formattedDate = 'Not specified';
    if (formData.requestedDate) {
      const date = new Date(formData.requestedDate);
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
          <h1 style="margin: 0; font-size: 24px;">New Contact Form Submission</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reference: ${contactRef}</p>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1f2937; margin-top: 0;">Contact Information</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151; width: 150px;">Name:</td><td style="padding: 8px 0; color: #6b7280;">${formData.name}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Email:</td><td style="padding: 8px 0; color: #6b7280;"><a href="mailto:${formData.email}" style="color: #3b82f6;">${formData.email}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Service Type:</td><td style="padding: 8px 0; color: #6b7280;">${formData.serviceType}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Zip Code:</td><td style="padding: 8px 0; color: #6b7280;">${formData.zipcode}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Requested Date:</td><td style="padding: 8px 0; color: #6b7280;">${formattedDate}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Document Type:</td><td style="padding: 8px 0; color: #6b7280;">${formData.documentType || 'Not specified'}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Message:</td><td style="padding: 8px 0; color: #6b7280;">${formData.message || 'No message provided'}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #374151;">Submitted:</td><td style="padding: 8px 0; color: #6b7280;">${new Date().toLocaleString()}</td></tr>
          </table>
        </div>
      </div>
    `;

    const clientEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">Thank You for Contacting Notary911!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reference: ${contactRef}</p>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Hello ${formData.name},</p>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Thank you for reaching out to Notary911! We've received your inquiry for <strong>${formData.serviceType}</strong> in the ${formData.zipcode} area and will get back to you within 2 hours.</p>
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

    await sendEmail(adminEmail, `New Contact Form Submission - ${contactRef}`, adminEmailContent);
    await sendEmail(formData.email, `Thank you for contacting Notary911 - ${contactRef}`, clientEmailContent);

    return new Response(JSON.stringify({ success: true, contactRef }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Contact form error:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to send email. Please try again or contact us directly.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
