import nodemailer from "nodemailer"

// Email configuration
const emailConfig = {
  host: process.env.SMTP_HOST!,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER!,
    pass: process.env.SMTP_PASS!
  }
}

// Create transporter
const transporter = nodemailer.createTransport(emailConfig)

export interface EmailOptions {
  to: string | string[]
  subject: string
  text?: string
  html?: string
  from?: string
  cc?: string | string[]
  bcc?: string | string[]
  attachments?: Array<{
    filename: string
    content: Buffer | string
    contentType?: string
  }>
}

export interface EmailTemplate {
  subject: string
  html: string
  text: string
}

/**
 * Send email
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  try {
    const mailOptions = {
      from: options.from || `"Axenyx" <${process.env.SMTP_FROM_EMAIL}>`,
      to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      ...(options.cc && { cc: Array.isArray(options.cc) ? options.cc.join(", ") : options.cc }),
      ...(options.bcc && { bcc: Array.isArray(options.bcc) ? options.bcc.join(", ") : options.bcc }),
      ...(options.attachments && { attachments: options.attachments })
    }

    await transporter.sendMail(mailOptions)
    console.log(`Email sent successfully to ${options.to}`)
  } catch (error) {
    console.error("Email sending failed:", error)
    throw new Error(`Failed to send email: ${error}`)
  }
}

/**
 * Welcome email template
 */
export function getWelcomeEmailTemplate(userName: string): EmailTemplate {
  return {
    subject: "Welcome to Axenyx - Premium Car Marketplace",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Axenyx</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; background: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Axenyx</h1>
            <p>Strength beneath every drive</p>
          </div>
          <div class="content">
            <h2>Hello ${userName}!</h2>
            <p>Welcome to Axenyx, the premium car marketplace where every drive represents strength, quality, and trust.</p>
            <p>With your new account, you can:</p>
            <ul>
              <li>Browse premium certified vehicles</li>
              <li>Save your favorite listings</li>
              <li>Schedule test drives</li>
              <li>Connect directly with sellers</li>
              <li>List your own vehicles for sale</li>
            </ul>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">
              Get Started
            </a>
            <p>If you have any questions, feel free to reach out to our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Axenyx. All rights reserved.</p>
            <p>You're receiving this email because you created an account on Axenyx.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Welcome to Axenyx!
      
      Hello ${userName}!
      
      Welcome to Axenyx, the premium car marketplace where every drive represents strength, quality, and trust.
      
      With your new account, you can:
      - Browse premium certified vehicles
      - Save your favorite listings
      - Schedule test drives
      - Connect directly with sellers
      - List your own vehicles for sale
      
      Get started: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard
      
      If you have any questions, feel free to reach out to our support team.
      
      © 2024 Axenyx. All rights reserved.
    `
  }
}

/**
 * Booking confirmation email template
 */
export function getBookingConfirmationTemplate(
  buyerName: string,
  sellerName: string,
  listingTitle: string,
  scheduledDate: Date,
  location: string
): EmailTemplate {
  const formattedDate = scheduledDate.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })

  return {
    subject: `Test Drive Confirmed - ${listingTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Test Drive Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .button { display: inline-block; background: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Test Drive Confirmed!</h1>
          </div>
          <div class="content">
            <h2>Hello ${buyerName}!</h2>
            <p>Your test drive has been confirmed. Here are the details:</p>
            
            <div class="details">
              <h3>${listingTitle}</h3>
              <p><strong>Date & Time:</strong> ${formattedDate}</p>
              <p><strong>Location:</strong> ${location}</p>
              <p><strong>Seller:</strong> ${sellerName}</p>
            </div>
            
            <p>Please arrive on time and bring a valid driver's license. The seller will contact you if there are any changes.</p>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/bookings" class="button">
              View Booking Details
            </a>
          </div>
          <div class="footer">
            <p>&copy; 2024 Axenyx. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Test Drive Confirmed!
      
      Hello ${buyerName}!
      
      Your test drive has been confirmed. Here are the details:
      
      Vehicle: ${listingTitle}
      Date & Time: ${formattedDate}
      Location: ${location}
      Seller: ${sellerName}
      
      Please arrive on time and bring a valid driver's license. The seller will contact you if there are any changes.
      
      View booking details: ${process.env.NEXT_PUBLIC_APP_URL}/bookings
      
      © 2024 Axenyx. All rights reserved.
    `
  }
}

/**
 * New message notification email template
 */
export function getMessageNotificationTemplate(
  recipientName: string,
  senderName: string,
  listingTitle: string,
  messagePreview: string
): EmailTemplate {
  return {
    subject: `New message about ${listingTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Message</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .message { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #000; }
          .button { display: inline-block; background: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Message</h1>
          </div>
          <div class="content">
            <h2>Hello ${recipientName}!</h2>
            <p>You have a new message from ${senderName} about <strong>${listingTitle}</strong>:</p>
            
            <div class="message">
              <p>${messagePreview}</p>
            </div>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/messages" class="button">
              View Message
            </a>
            
            <p>You can reply directly through the Axenyx platform.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Axenyx. All rights reserved.</p>
            <p>You can update your notification preferences in your account settings.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      New Message
      
      Hello ${recipientName}!
      
      You have a new message from ${senderName} about ${listingTitle}:
      
      "${messagePreview}"
      
      View and reply: ${process.env.NEXT_PUBLIC_APP_URL}/messages
      
      © 2024 Axenyx. All rights reserved.
    `
  }
}

/**
 * Listing published notification email
 */
export function getListingPublishedTemplate(
  sellerName: string,
  listingTitle: string,
  listingId: string
): EmailTemplate {
  return {
    subject: `Your listing is now live - ${listingTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Listing Published</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; background: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Your Listing is Live!</h1>
          </div>
          <div class="content">
            <h2>Hello ${sellerName}!</h2>
            <p>Great news! Your listing <strong>${listingTitle}</strong> is now live on Axenyx and visible to potential buyers.</p>
            
            <p>What happens next:</p>
            <ul>
              <li>Buyers can now view and favorite your listing</li>
              <li>You'll receive notifications for messages and test drive requests</li>
              <li>You can manage your listing anytime from your dashboard</li>
            </ul>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/listings/${listingId}" class="button">
              View Your Listing
            </a>
            
            <p>Tips for success:</p>
            <ul>
              <li>Respond quickly to buyer inquiries</li>
              <li>Keep your listing information up to date</li>
              <li>Add high-quality photos to attract more buyers</li>
            </ul>
          </div>
          <div class="footer">
            <p>&copy; 2024 Axenyx. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Your Listing is Live!
      
      Hello ${sellerName}!
      
      Great news! Your listing "${listingTitle}" is now live on Axenyx and visible to potential buyers.
      
      What happens next:
      - Buyers can now view and favorite your listing
      - You'll receive notifications for messages and test drive requests
      - You can manage your listing anytime from your dashboard
      
      View your listing: ${process.env.NEXT_PUBLIC_APP_URL}/listings/${listingId}
      
      Tips for success:
      - Respond quickly to buyer inquiries
      - Keep your listing information up to date
      - Add high-quality photos to attract more buyers
      
      © 2024 Axenyx. All rights reserved.
    `
  }
}

/**
 * Payment confirmation email template
 */
export function getPaymentConfirmationTemplate(
  buyerName: string,
  amount: number,
  listingTitle: string,
  transactionId: string
): EmailTemplate {
  return {
    subject: `Payment Confirmation - ${listingTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Payment Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .button { display: inline-block; background: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Confirmed</h1>
          </div>
          <div class="content">
            <h2>Hello ${buyerName}!</h2>
            <p>Your payment has been successfully processed.</p>
            
            <div class="details">
              <h3>Transaction Details</h3>
              <p><strong>Vehicle:</strong> ${listingTitle}</p>
              <p><strong>Amount:</strong> $${amount.toLocaleString()}</p>
              <p><strong>Transaction ID:</strong> ${transactionId}</p>
              <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <p>Your funds are held securely in escrow until the transaction is completed. The seller will be notified and can now proceed with the next steps.</p>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/transactions" class="button">
              View Transaction
            </a>
          </div>
          <div class="footer">
            <p>&copy; 2024 Axenyx. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Payment Confirmed
      
      Hello ${buyerName}!
      
      Your payment has been successfully processed.
      
      Transaction Details:
      Vehicle: ${listingTitle}
      Amount: $${amount.toLocaleString()}
      Transaction ID: ${transactionId}
      Date: ${new Date().toLocaleDateString()}
      
      Your funds are held securely in escrow until the transaction is completed. The seller will be notified and can now proceed with the next steps.
      
      View transaction: ${process.env.NEXT_PUBLIC_APP_URL}/transactions
      
      © 2024 Axenyx. All rights reserved.
    `
  }
}

/**
 * Test email connectivity
 */
export async function testEmailConnection(): Promise<boolean> {
  try {
    await transporter.verify()
    console.log("SMTP connection verified successfully")
    return true
  } catch (error) {
    console.error("SMTP connection failed:", error)
    return false
  }
}