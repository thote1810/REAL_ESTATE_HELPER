const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');

  if (!user || !pass || user.includes('your_') || pass.includes('your_')) {
    const err = new Error(
      'Email service is not configured. Replace the placeholder EMAIL_USER / EMAIL_PASS in server/.env with your Gmail address and 16-character Gmail App Password.'
    );
    err.status = 500;
    throw err;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    });
  }

  return transporter;
}

function getFromAddress() {
  return process.env.EMAIL_FROM || `RealEstate <${(process.env.EMAIL_USER || '').trim()}>`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendOtpEmail({ to, fullName, otp }) {
  const mailTransporter = getTransporter();
  const safeName = escapeHtml(fullName || 'there');

  await mailTransporter.sendMail({
    from: getFromAddress(),
    to,
    subject: 'Your RealEstate Verification Code',
    text: `Hi ${fullName || 'there'},\n\nYour email verification code is: ${otp}\n\nThis code will expire in 5 minutes. If you did not request this, you can safely ignore this email.\n\n— RealEstate`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e0e3e5; border-radius: 16px; background: #ffffff; color: #191c1e;">
        <h2 style="margin: 0 0 8px; font-size: 20px;">Verify your email</h2>
        <p style="margin: 0 0 20px; font-size: 14px; color: #494454;">
          Hi ${safeName}, enter the 6-digit code below to finish creating your RealEstate account.
        </p>
        <div style="text-align: center; padding: 18px; background: #f3f0fd; border-radius: 12px; margin-bottom: 20px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #663ad7;">${escapeHtml(otp)}</span>
        </div>
        <p style="margin: 0 0 8px; font-size: 13px; color: #494454;">
          This code expires in <strong>5 minutes</strong>.
        </p>
        <p style="margin: 0; font-size: 12px; color: #7a7486;">
          If you didn't request this verification code, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

async function sendInquiryEmail({
  to,
  ownerName,
  listingTitle,
  listingAddress,
  senderName,
  senderEmail,
  phone,
  tourWindow,
  message,
}) {
  const mailTransporter = getTransporter();
  const cleanTitle = String(listingTitle || listingAddress || 'Your Property Listing')
    .replace(/[\r\n]+/g, ' ')
    .trim();

  const safeOwnerName = escapeHtml(ownerName || 'Property Owner');
  const safeTitle = escapeHtml(cleanTitle);
  const safeAddress = escapeHtml(listingAddress || '');
  const safeSenderName = escapeHtml(senderName);
  const safeSenderEmail = escapeHtml(senderEmail);
  const safePhone = phone ? escapeHtml(phone) : '';
  const safeTourWindow = tourWindow ? escapeHtml(tourWindow) : '';
  const safeMessageHtml = escapeHtml(message).replace(/\n/g, '<br />');

  const textLines = [
    `Hi ${ownerName || 'Property Owner'},`,
    '',
    `You have received a new inquiry for "${cleanTitle}".`,
    listingAddress ? `Address: ${listingAddress}` : null,
    '',
    `From: ${senderName} (${senderEmail})`,
    phone ? `Phone: ${phone}` : null,
    tourWindow ? `Preferred Tour Window: ${tourWindow}` : null,
    '',
    'Message:',
    message,
    '',
    `Reply directly to this email to respond to ${senderName} (${senderEmail}).`,
    '',
    '— RealEstate',
  ].filter((line) => line !== null);

  await mailTransporter.sendMail({
    from: getFromAddress(),
    to,
    replyTo: { name: senderName, address: senderEmail },
    subject: `New Inquiry for ${cleanTitle} — RealEstate`,
    text: textLines.join('\n'),
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e0e3e5; border-radius: 16px; background: #ffffff; color: #191c1e;">
        <div style="margin-bottom: 16px;">
          <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background: #e8ddff; color: #20005e; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">New Property Inquiry</span>
          <h2 style="margin: 12px 0 4px; font-size: 20px; color: #191c1e;">${safeTitle}</h2>
          ${safeAddress ? `<p style="margin: 0; font-size: 13px; color: #494454;">${safeAddress}</p>` : ''}
        </div>

        <p style="margin: 0 0 16px; font-size: 14px; color: #494454;">
          Hi ${safeOwnerName}, <strong>${safeSenderName}</strong> sent you a message about your listing:
        </p>

        <div style="padding: 16px; background: #f7f9fb; border-left: 4px solid #663ad7; border-radius: 8px; margin-bottom: 20px; font-size: 14px; line-height: 1.6; color: #191c1e;">
          ${safeMessageHtml}
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #7a7486; width: 150px;">Sender Name</td>
            <td style="padding: 6px 0; color: #191c1e; font-weight: 600;">${safeSenderName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #7a7486;">Sender Email</td>
            <td style="padding: 6px 0; color: #663ad7; font-weight: 600;">${safeSenderEmail}</td>
          </tr>
          ${
            safePhone
              ? `<tr>
                  <td style="padding: 6px 0; color: #7a7486;">Phone</td>
                  <td style="padding: 6px 0; color: #191c1e; font-weight: 600;">${safePhone}</td>
                </tr>`
              : ''
          }
          ${
            safeTourWindow
              ? `<tr>
                  <td style="padding: 6px 0; color: #7a7486;">Preferred Tour</td>
                  <td style="padding: 6px 0; color: #191c1e; font-weight: 600;">${safeTourWindow}</td>
                </tr>`
              : ''
          }
        </table>

        <p style="margin: 0; font-size: 12px; color: #7a7486;">
          You can hit <strong>Reply</strong> in your email client to respond directly to ${safeSenderName} (${safeSenderEmail}).
        </p>
      </div>
    `,
  });
}

async function sendListingStatusEmail({
  to,
  ownerName,
  listingTitle,
  listingAddress,
  status,
  rejectionReason,
}) {
  const mailTransporter = getTransporter();
  const isApproved = status === 'active';
  const cleanTitle = String(listingTitle || listingAddress || 'Your Property Listing')
    .replace(/[\r\n]+/g, ' ')
    .trim();

  const safeOwnerName = escapeHtml(ownerName || 'Property Owner');
  const safeTitle = escapeHtml(cleanTitle);
  const safeAddress = escapeHtml(listingAddress || '');
  const safeReason = rejectionReason ? escapeHtml(rejectionReason).replace(/\n/g, '<br />') : '';

  const subject = isApproved
    ? `Your listing "${cleanTitle}" is Approved & Live — RealEstate`
    : `Action Needed: Your listing "${cleanTitle}" was Declined — RealEstate`;

  const textLines = isApproved
    ? [
        `Hi ${ownerName || 'Property Owner'},`,
        '',
        `Great news! Your property listing "${cleanTitle}" has been verified and approved by our admin team.`,
        listingAddress ? `Address: ${listingAddress}` : null,
        '',
        'It is now live and visible to buyers and renters on RealEstate.',
        '',
        '— RealEstate',
      ].filter((line) => line !== null)
    : [
        `Hi ${ownerName || 'Property Owner'},`,
        '',
        `Your property listing "${cleanTitle}" was reviewed and declined by our admin team.`,
        listingAddress ? `Address: ${listingAddress}` : null,
        '',
        `Reason: ${rejectionReason || 'Did not meet verification guidelines.'}`,
        '',
        'Please update your listing in your dashboard and resubmit it for verification.',
        '',
        '— RealEstate',
      ].filter((line) => line !== null);

  await mailTransporter.sendMail({
    from: getFromAddress(),
    to,
    subject,
    text: textLines.join('\n'),
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e0e3e5; border-radius: 16px; background: #ffffff; color: #191c1e;">
        <div style="margin-bottom: 16px;">
          <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background: ${
            isApproved ? '#e8ddff' : '#ffdad6'
          }; color: ${
            isApproved ? '#20005e' : '#93000a'
          }; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">
            ${isApproved ? 'Listing Approved' : 'Listing Declined'}
          </span>
          <h2 style="margin: 12px 0 4px; font-size: 20px; color: #191c1e;">${safeTitle}</h2>
          ${safeAddress ? `<p style="margin: 0; font-size: 13px; color: #494454;">${safeAddress}</p>` : ''}
        </div>

        <p style="margin: 0 0 16px; font-size: 14px; color: #494454; line-height: 1.6;">
          Hi ${safeOwnerName},<br />
          ${
            isApproved
              ? 'Your property listing has been verified and approved by our admin team. It is now live and visible to buyers and renters on RealEstate.'
              : 'Your property listing could not be approved during verification. Please review the reason below, update your listing, and resubmit it.'
          }
        </p>

        ${
          !isApproved && safeReason
            ? `<div style="padding: 16px; background: #fff5f4; border-left: 4px solid #ba1a1a; border-radius: 8px; margin-bottom: 20px; font-size: 14px; line-height: 1.6; color: #191c1e;">
                <strong style="display: block; margin-bottom: 4px; color: #93000a; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Reason for Decline</strong>
                ${safeReason}
              </div>`
            : ''
        }

        <p style="margin: 0; font-size: 12px; color: #7a7486;">
          — RealEstate Verification Team
        </p>
      </div>
    `,
  });
}

module.exports = { sendOtpEmail, sendInquiryEmail, sendListingStatusEmail };
