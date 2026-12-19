const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: SMTP_SECURE === 'true',
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
    return transporter;
  }
  return null;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'Meridian Press Editorial Office <editorial@meridianresearch.org>';
  const mail = getTransporter();

  if (!mail) {
    console.log(`[Email Simulation - SMTP not configured]\nTo: ${to}\nSubject: ${subject}\nBody: ${text || ''}\n`);
    return { simulated: true };
  }

  try {
    const info = await mail.sendMail({ from, to, subject, html, text });
    return { messageId: info.messageId };
  } catch (error) {
    console.error('Email delivery failed:', error.message);
    return { error: error.message };
  }
};

const wrapAcademicTemplate = (title, bodyHtml) => `
  <div style="font-family: 'Georgia', serif; color: #1e293b; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; background: #ffffff;">
    <div style="background: #0F213E; padding: 24px 28px; border-bottom: 3px solid #B68D40;">
      <p style="margin: 0; font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #C9A24D;">Meridian Press &amp; Research Institute</p>
      <h1 style="margin: 6px 0 0; font-size: 20px; color: #ffffff; font-weight: 600;">${title}</h1>
    </div>
    <div style="padding: 28px; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.65; color: #334155;">
      ${bodyHtml}
    </div>
    <div style="background: #f8fafc; padding: 16px 28px; border-top: 1px solid #e2e8f0; font-family: Arial, sans-serif; font-size: 12px; color: #64748b;">
      Meridian Press &amp; Research Institute &bull; Editorial Office
    </div>
  </div>
`;

const getSiteUrl = () =>
  (
    process.env.SITE_URL ||
    process.env.CLIENT_URL ||
    (process.env.NODE_ENV === 'production' || process.env.RENDER
      ? 'https://research-platform-hn36.onrender.com'
      : 'http://localhost:5173')
  ).replace(/\/+$/, '');

const sendSubmissionConfirmation = async (submission) => {
  const siteUrl = getSiteUrl();
  const html = wrapAcademicTemplate(
    'Manuscript Submission Received',
    `
      <p>Dear ${submission.fullName},</p>
      <p>Thank you for submitting your manuscript to <strong>Meridian Press &amp; Research Institute</strong>.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #f8fafc; border: 1px solid #e2e8f0;">
        <tr><td style="padding: 10px 14px; font-weight: 600; width: 160px;">Submission ID:</td><td style="padding: 10px 14px; font-family: monospace;">${submission.submissionId}</td></tr>
        <tr><td style="padding: 10px 14px; font-weight: 600;">Manuscript Title:</td><td style="padding: 10px 14px;">${submission.title}</td></tr>
        <tr><td style="padding: 10px 14px; font-weight: 600;">Current Status:</td><td style="padding: 10px 14px;">Pending Review</td></tr>
      </table>
      <p>You may track the editorial status of your submission at any time using your Submission ID and registered email address:</p>
      <p><a href="${siteUrl}/track-submission" style="display: inline-block; background: #0F213E; color: #ffffff; padding: 10px 18px; text-decoration: none; font-weight: 600;">Track Submission Status</a></p>
      <p>Sincerely,<br/>Editorial Office</p>
    `
  );
  return sendEmail({
    to: submission.email,
    subject: `Submission Confirmation [${submission.submissionId}] - Meridian Press`,
    html,
    text: `Your manuscript "${submission.title}" has been received. Submission ID: ${submission.submissionId}. Status: Pending Review.`,
  });
};

const sendAdminNewSubmissionAlert = async (submission) => {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;
  if (!adminEmail) return null;
  const html = wrapAcademicTemplate(
    'New Research Manuscript Submitted',
    `
      <p>A new manuscript has been submitted through the public portal.</p>
      <ul>
        <li><strong>Submission ID:</strong> ${submission.submissionId}</li>
        <li><strong>Title:</strong> ${submission.title}</li>
        <li><strong>Corresponding Author:</strong> ${submission.fullName} (${submission.email})</li>
        <li><strong>Institution:</strong> ${submission.institution}, ${submission.country}</li>
      </ul>
      <p>Please sign in to the Admin Editorial Console to inspect the PDF and assign review status.</p>
    `
  );
  return sendEmail({
    to: adminEmail,
    subject: `New Manuscript Submission [${submission.submissionId}]`,
    html,
    text: `New submission ${submission.submissionId}: "${submission.title}" by ${submission.fullName}.`,
  });
};

const sendSubmissionStatusEmail = async (submission, newStatus, feedback = '') => {
  const siteUrl = getSiteUrl();
  const titles = {
    'Revision Required': 'Editorial Decision: Revision Required',
    Accepted: 'Editorial Decision: Manuscript Accepted',
    Rejected: 'Editorial Decision: Manuscript Not Accepted',
    'Under Review': 'Manuscript Status Update: Under Review',
  };
  const heading = titles[newStatus] || `Manuscript Status Update: ${newStatus}`;
  const html = wrapAcademicTemplate(
    heading,
    `
      <p>Dear ${submission.fullName},</p>
      <p>The editorial status of your manuscript <strong>"${submission.title}"</strong> (ID: <code>${submission.submissionId}</code>) has been updated to <strong>${newStatus}</strong>.</p>
      ${feedback ? `<div style="background: #f8fafc; border-left: 3px solid #B68D40; padding: 12px 16px; margin: 16px 0;"><strong>Editorial Feedback:</strong><br/>${feedback}</div>` : ''}
      <p>You can view the latest status on our <a href="${siteUrl}/track-submission">Submission Tracking Portal</a>.</p>
      <p>Sincerely,<br/>Meridian Press Editorial Office</p>
    `
  );
  return sendEmail({
    to: submission.email,
    subject: `${heading} [${submission.submissionId}]`,
    html,
    text: `Manuscript "${submission.title}" (${submission.submissionId}) status: ${newStatus}. ${feedback}`,
  });
};

const sendPaperPublishedEmail = async ({ email, authorName, paper }) => {
  const siteUrl = getSiteUrl();
  const paperUrl = `${siteUrl}/research/${paper.slug}`;
  const html = wrapAcademicTemplate(
    'Your Research Paper Is Now Published',
    `
      <p>Dear ${authorName},</p>
      <p>We are pleased to inform you that your research paper <strong>"${paper.title}"</strong> has been officially published on Meridian Press &amp; Research Institute.</p>
      <p><strong>Public URL:</strong> <a href="${paperUrl}">${paperUrl}</a></p>
      ${paper.doi ? `<p><strong>DOI:</strong> ${paper.doi}</p>` : ''}
      <p>Thank you for contributing your scholarship to our academic community.</p>
      <p>Sincerely,<br/>Meridian Press Editorial Office</p>
    `
  );
  return sendEmail({
    to: email,
    subject: `Published: "${paper.title}" - Meridian Press`,
    html,
    text: `Your paper "${paper.title}" is now published at ${paperUrl}.`,
  });
};

const sendContactNotification = async (contact) => {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;
  if (!adminEmail) return null;
  const html = wrapAcademicTemplate(
    'New Contact Inquiry Received',
    `
      <p><strong>From:</strong> ${contact.name} (${contact.email})</p>
      <p><strong>Subject:</strong> ${contact.subject}</p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; margin-top: 12px;">
        ${contact.message.replace(/\n/g, '<br/>')}
      </div>
    `
  );
  return sendEmail({
    to: adminEmail,
    subject: `Contact Form: ${contact.subject}`,
    html,
    text: `Contact from ${contact.name} (${contact.email}): ${contact.message}`,
  });
};

module.exports = {
  sendEmail,
  sendSubmissionConfirmation,
  sendAdminNewSubmissionAlert,
  sendSubmissionStatusEmail,
  sendPaperPublishedEmail,
  sendContactNotification,
};
