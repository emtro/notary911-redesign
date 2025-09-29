// EmailJS configuration and service functions
import emailjs from '@emailjs/browser';

// EmailJS configuration
const EMAILJS_SERVICE_ID = 'service_m72vb7i'; // Replace with your EmailJS service ID
const EMAILJS_TEMPLATE_ID_CONTACT = 'template_wm6kcof'; // Replace with your contact template ID
const EMAILJS_TEMPLATE_ID_BOOKING = 'template_ek3mq2m'; // Replace with your booking template ID
const EMAILJS_PUBLIC_KEY = 'AaR6otvfLJlQS1upm'; // Replace with your EmailJS public key

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

export interface ContactData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  serviceType: string;
  zipcode: string;
  requestedDate?: string;
  documentType: string;
  message?: string;
  smsOptin?: string;
}

export interface BookingData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  serviceType: string;
  documentTypes: string;
  appointmentDate: string;
  appointmentTime: string;
  notes?: string;
}

// Generate contact reference
function generateContactRef(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `NCT-${timestamp}-${random}`.toUpperCase();
}

// Generate booking reference
function generateBookingRef(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `NBK-${timestamp}-${random}`.toUpperCase();
}

// Send contact form email
export async function sendContactEmail(data: ContactData): Promise<{ success: boolean; contactRef: string; error?: string }> {
  try {
    // Validate EmailJS configuration first
    if (!validateEmailJSConfig()) {
      return { 
        success: false, 
        contactRef: '', 
        error: 'EmailJS not configured. Please check your EmailJS credentials in src/lib/emailjs.ts' 
      };
    }

    const contactRef = generateContactRef();
    
    // Format requested date for display
    let formattedDate = 'Not specified';
    if (data.requestedDate) {
      const date = new Date(data.requestedDate);
      formattedDate = date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    const templateParams = {
      // Admin email parameters
      admin_email: 'info@notary911.com',
      contact_ref: contactRef,
      client_name: `${data.firstName} ${data.lastName}`,
      client_email: data.email,
      client_phone: data.phone,
      service_type: data.serviceType,
      zipcode: data.zipcode,
      requested_date: formattedDate,
      document_type: data.documentType,
      message: data.message || 'No message provided',
      sms_optin: data.smsOptin ? 'Yes' : 'No',
      submission_date: new Date().toLocaleString(),
      
      // Client email parameters
      client_first_name: data.firstName,
      client_email_confirmation: data.email,
      client_service_type: data.serviceType,
      client_location: data.zipcode,
      client_requested_date: formattedDate,
      client_documents: data.documentType,
      
      // Quick action links
      reply_link: `mailto:${data.email}?subject=Re: Your Notary911 Inquiry (${contactRef})&body=Hello ${data.firstName},%0D%0A%0D%0AThank you for contacting Notary911.`,
      call_link: `tel:${data.phone}`,
      text_link: `sms:${data.phone}`
    };

    console.log('Sending EmailJS request with params:', {
      serviceId: EMAILJS_SERVICE_ID,
      templateId: EMAILJS_TEMPLATE_ID_CONTACT,
      publicKey: EMAILJS_PUBLIC_KEY.substring(0, 8) + '...'
    });

    // Send email using EmailJS
    const result = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID_CONTACT,
      templateParams
    );

    console.log('Email sent successfully:', result);
    return { success: true, contactRef };
    
  } catch (error) {
    console.error('Failed to send contact email:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Check for specific EmailJS errors
      if (error.message.includes('Invalid template ID')) {
        errorMessage = 'EmailJS template not found. Please check your template ID.';
      } else if (error.message.includes('Invalid service ID')) {
        errorMessage = 'EmailJS service not found. Please check your service ID.';
      } else if (error.message.includes('Invalid public key')) {
        errorMessage = 'EmailJS public key is invalid. Please check your public key.';
      } else if (error.message.includes('Template variables')) {
        errorMessage = 'EmailJS template variables error. Please check your template configuration.';
      } else if (error.message.includes('Network')) {
        errorMessage = 'Network error. Please check your internet connection.';
      }
    }
    
    return { 
      success: false, 
      contactRef: '', 
      error: errorMessage
    };
  }
}

// Send booking form email
export async function sendBookingEmail(data: BookingData): Promise<{ success: boolean; bookingRef: string; error?: string }> {
  try {
    const bookingRef = generateBookingRef();
    
    // Format appointment date and time for display
    const appointmentDateTime = new Date(`${data.appointmentDate}T${data.appointmentTime}:00`);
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

    const templateParams = {
      // Admin email parameters
      admin_email: 'info@notary911.com',
      booking_ref: bookingRef,
      client_name: `${data.firstName} ${data.lastName}`,
      client_email: data.email,
      client_phone: data.phone,
      client_address: data.address,
      service_type: data.serviceType,
      document_types: data.documentTypes,
      appointment_date: formattedDate,
      appointment_time: formattedTime,
      notes: data.notes || 'No notes provided',
      submission_date: new Date().toLocaleString(),
      
      // Client email parameters
      client_first_name: data.firstName,
      client_email_confirmation: data.email,
      client_service: data.serviceType,
      client_documents: data.documentTypes,
      client_requested_date: formattedDate,
      client_requested_time: formattedTime,
      client_location: data.address,
      
      // Quick action links
      reply_link: `mailto:${data.email}?subject=Re: Notary Appointment Request (${bookingRef})&body=Hello ${data.firstName},%0D%0A%0D%0AThank you for your appointment request.`
    };

    // Send email using EmailJS
    const result = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID_BOOKING,
      templateParams
    );

    console.log('Booking email sent successfully:', result);
    return { success: true, bookingRef };
    
  } catch (error) {
    console.error('Failed to send booking email:', error);
    return { 
      success: false, 
      bookingRef: '', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// Validate EmailJS configuration
export function validateEmailJSConfig(): boolean {
  const required = [
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID_CONTACT,
    EMAILJS_TEMPLATE_ID_BOOKING,
    EMAILJS_PUBLIC_KEY
  ];
  
  return required.every(value => value && value !== 'your_service_id' && value !== 'your_contact_template_id' && value !== 'your_booking_template_id' && value !== 'your_public_key');
}

// Test EmailJS configuration
export async function testEmailJSConfig(): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('🔍 Starting EmailJS configuration test...');
    
    // Check if EmailJS is loaded
    if (typeof emailjs === 'undefined') {
      return { 
        success: false, 
        error: 'EmailJS library not loaded. Check if @emailjs/browser is properly installed.' 
      };
    }
    
    console.log('✅ EmailJS library loaded');
    
    if (!validateEmailJSConfig()) {
      return { 
        success: false, 
        error: 'EmailJS configuration is incomplete. Please check your credentials.' 
      };
    }
    
    console.log('✅ EmailJS configuration validated');
    console.log('📧 Service ID:', EMAILJS_SERVICE_ID);
    console.log('📧 Template ID:', EMAILJS_TEMPLATE_ID_CONTACT);
    console.log('📧 Public Key (first 8 chars):', EMAILJS_PUBLIC_KEY.substring(0, 8));

    // Try to send a test email
    const testParams = {
      admin_email: 'info@notary911.com',
      contact_ref: 'TEST-123',
      client_name: 'Test User',
      client_email: 'test@example.com',
      client_phone: '555-123-4567',
      service_type: 'Test Service',
      zipcode: '10001',
      requested_date: 'Test Date',
      document_type: 'Test Document',
      message: 'This is a test message',
      sms_optin: 'No',
      submission_date: new Date().toLocaleString(),
      client_first_name: 'Test',
      client_email_confirmation: 'test@example.com',
      client_service_type: 'Test Service',
      client_location: '10001',
      client_requested_date: 'Test Date',
      client_documents: 'Test Document',
      reply_link: 'mailto:test@example.com',
      call_link: 'tel:555-123-4567',
      text_link: 'sms:555-123-4567'
    };

    console.log('📤 Sending test email with params:', testParams);
    
    const result = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID_CONTACT,
      testParams
    );

    console.log('✅ EmailJS test successful:', result);
    return { success: true };
    
  } catch (error) {
    console.error('❌ EmailJS test failed with detailed error:', error);
    console.error('Error type:', typeof error);
    console.error('Error constructor:', error?.constructor?.name);
    if (error instanceof Error) {
      console.error('Error stack:', error.stack);
    }
    
    let errorMessage = 'Unknown error';
    
    if (error instanceof Error) {
      errorMessage = error.message;
      console.error('Error message:', error.message);
      
      // Check for specific error types
      if (error.message.includes('Invalid template ID')) {
        errorMessage = `Template ID "${EMAILJS_TEMPLATE_ID_CONTACT}" not found. Please check your EmailJS dashboard.`;
      } else if (error.message.includes('Invalid service ID')) {
        errorMessage = `Service ID "${EMAILJS_SERVICE_ID}" not found. Please check your EmailJS dashboard.`;
      } else if (error.message.includes('Invalid public key')) {
        errorMessage = `Public key "${EMAILJS_PUBLIC_KEY.substring(0, 8)}..." is invalid. Please check your EmailJS dashboard.`;
      } else if (error.message.includes('Template variables')) {
        errorMessage = 'Template variables error. Please check your template configuration in EmailJS dashboard.';
      } else if (error.message.includes('Network')) {
        errorMessage = 'Network error. Please check your internet connection and try again.';
      } else if (error.message.includes('CORS')) {
        errorMessage = 'CORS error. Please check your domain configuration in EmailJS dashboard.';
      } else if (error.message.includes('403') || error.message.includes('401')) {
        errorMessage = 'Authentication error. Please check your EmailJS credentials and domain verification.';
      } else if (error.message.includes('400')) {
        errorMessage = 'Bad request. Please check your template variables and service configuration.';
      } else if (error.message.includes('500')) {
        errorMessage = 'EmailJS server error. Please try again later or contact EmailJS support.';
      }
    } else if (typeof error === 'object' && error !== null) {
      // Handle non-Error objects
      if ('message' in error) {
        errorMessage = String(error.message);
      } else if ('error' in error) {
        errorMessage = String(error.error);
      } else {
        errorMessage = `Unexpected error object: ${JSON.stringify(error)}`;
      }
    } else {
      errorMessage = `Unexpected error type: ${typeof error} - ${String(error)}`;
    }
    
    return { 
      success: false, 
      error: errorMessage
    };
  }
}
