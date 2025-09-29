import type { APIRoute } from 'astro';
import { Resend } from 'resend';

const resend = new Resend(import.meta.env.RESEND_API_KEY);
const adminEmail = import.meta.env.ADMIN_EMAIL || 'info@notary911.com';

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.json();
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'serviceType', 'documentTypes'];
    for (const field of requiredFields) {
      if (!formData[field]) {
        return new Response(JSON.stringify({ 
          success: false, 
          error: `Missing required field: ${field}` 
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Generate booking reference
    const bookingRef = `NBK-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`.toUpperCase();
    
    // Format appointment date and time for display
    let formattedDateTime = 'Not specified';
    if (formData.appointmentDate && formData.appointmentTime) {
      const appointmentDateTime = new Date(`${formData.appointmentDate}T${formData.appointmentTime}:00`);
      const formattedDate = appointmentDateTime.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      const formattedTime = appointmentDateTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      formattedDateTime = `${formattedDate} at ${formattedTime}`;
    }

    // Admin email content
    const adminEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">New Booking Request</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reference: ${bookingRef}</p>
        </div>
        
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1f2937; margin-top: 0;">Booking Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151; width: 150px;">Name:</td>
              <td style="padding: 8px 0; color: #6b7280;">${formData.firstName} ${formData.lastName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Email:</td>
              <td style="padding: 8px 0; color: #6b7280;"><a href="mailto:${formData.email}" style="color: #3b82f6;">${formData.email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Phone:</td>
              <td style="padding: 8px 0; color: #6b7280;"><a href="tel:${formData.phone}" style="color: #3b82f6;">${formData.phone}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Address:</td>
              <td style="padding: 8px 0; color: #6b7280;">${formData.address}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Service Type:</td>
              <td style="padding: 8px 0; color: #6b7280;">${formData.serviceType}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Document Types:</td>
              <td style="padding: 8px 0; color: #6b7280;">${formData.documentTypes}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Appointment:</td>
              <td style="padding: 8px 0; color: #6b7280;">${formattedDateTime}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Notes:</td>
              <td style="padding: 8px 0; color: #6b7280;">${formData.notes || 'No notes provided'}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Submitted:</td>
              <td style="padding: 8px 0; color: #6b7280;">${new Date().toLocaleString()}</td>
            </tr>
          </table>
          
          <div style="margin-top: 30px; padding: 20px; background: #f9fafb; border-radius: 8px;">
            <h3 style="color: #1f2937; margin-top: 0;">Quick Actions</h3>
            <div style="display: flex; gap: 15px; flex-wrap: wrap;">
              <a href="mailto:${formData.email}?subject=Re: Your Notary911 Booking Request (${bookingRef})&body=Hello ${formData.firstName},%0D%0A%0D%0AThank you for your booking request." 
                 style="background: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                Reply via Email
              </a>
              <a href="tel:${formData.phone}" 
                 style="background: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                Call Client
              </a>
              <a href="sms:${formData.phone}" 
                 style="background: #8b5cf6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                Send SMS
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    // Client confirmation email content
    const clientEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">Thank You for Your Booking Request!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reference: ${bookingRef}</p>
        </div>
        
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Hello ${formData.firstName},</p>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Thank you for requesting a booking for <strong>${formData.serviceType}</strong> 
            at ${formData.address}. We'll review your request and send you a confirmation with pricing within 2 hours.
          </p>
          
          <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0;">
            <h3 style="color: #1e40af; margin-top: 0;">What happens next?</h3>
            <ul style="color: #374151; margin: 0; padding-left: 20px;">
              <li>We'll review your booking details and availability</li>
              <li>Calculate travel time and service costs</li>
              <li>Send you a confirmation with pricing within 2 hours</li>
              <li>Schedule your appointment once confirmed</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://notary911.com/contact" 
               style="background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Contact Us
            </a>
          </div>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px;">
            <p style="color: #6b7280; font-size: 14px; margin: 0;">
              <strong>Need immediate assistance?</strong><br>
              Call us at (555) 123-4567 or email info@notary911.com
            </p>
          </div>
        </div>
      </div>
    `;

    // Send admin notification email
    await resend.emails.send({
      from: 'Notary911 <info@notary911.com>',
      to: [adminEmail],
      subject: `New Booking Request - ${bookingRef}`,
      html: adminEmailContent,
    });

    // Send client confirmation email
    await resend.emails.send({
      from: 'Notary911 <info@notary911.com>',
      to: [formData.email],
      subject: `Thank you for your booking request - ${bookingRef}`,
      html: clientEmailContent,
    });

    return new Response(JSON.stringify({ 
      success: true, 
      bookingRef: bookingRef 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Booking form error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Failed to send email. Please try again or contact us directly.' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
