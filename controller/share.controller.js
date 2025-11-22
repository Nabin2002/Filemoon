const ShareModel = require("../model/share.model");
const nodemailer = require("nodemailer");

const conn = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
    }
});

const getEmailTemplate = (link) => {
    return ` <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <title>FileMoon - Secure File Access</title>
                </head>
                <body style="margin:0; padding:0; background-color:#f3f6fb; font-family:'Segoe UI', Arial, sans-serif;">

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                    <tr>
                        <td align="center" style="padding: 32px 16px;">
                        
                        <!-- Email Container -->
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" 
                            style="max-width:600px; background:#ffffff; border-radius:10px; box-shadow:0 2px 6px rgba(0,0,0,0.05); border:1px solid #e4e8ee;">
                            
                            <!-- Header -->
                            <tr>
                            <td align="center" style="padding: 24px 20px 12px 20px; border-bottom:1px solid #f0f2f5;">
                                <h1 style="margin:0; font-size:24px; color:#1565d8;">📂 FileMoon</h1>
                                <p style="margin:6px 0 0 0; font-size:13px; color:#666;">Secure File Sharing Service</p>
                            </td>
                            </tr>

                            <!-- Body -->
                            <tr>
                            <td style="padding: 28px 28px 16px 28px; color:#333333; font-size:14px; line-height:1.6;">
                                <p style="margin:0 0 18px;">
                                You’ve been granted secure access to a file from <strong>Nabin</strong> through FileMoon.
                                Please review the details below.
                                </p>

                                <!-- File Box -->
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" 
                                style="border:1px solid #e5e8ec; border-radius:8px; background:#fafbfc; margin:16px 0;">
                                <tr>
                                    <td style="padding:16px;">
                                    <p style="margin:0; font-weight:600; font-size:15px; color:#222;">📄 Project_Report.pdf</p>
                                    <p style="margin:4px 0; font-size:13px; color:#777;">File size: 2.4 MB</p>
                                    <p style="margin:4px 0; font-size:13px; color:#d32f2f;">
                                        ⏳ Access valid until: <strong>October 20, 2025</strong>
                                    </p>
                                    <a href="${link}" download
                                        style="display:inline-block; margin-top:12px; padding:10px 20px; background:#1565d8; color:#fff; text-decoration:none; font-size:14px; border-radius:6px; font-weight:500;">
                                        Download File
                                    </a>
                                    </td>
                                </tr>
                                </table>

                                <p style="font-size:13px; color:#555; margin:12px 0;">
                                ⚠️ <strong>Note:</strong> This link will expire after the validity date. 
                                If you still need the file after it expires, please request it again.
                                </p>

                                <p style="font-size:13px; color:#555; margin:16px 0 0;">
                                For any questions, contact our support team at
                                <a href="mailto:support@filemoon.com" style="color:#1565d8; text-decoration:none;">support@filemoon.com</a>.
                                </p>
                            </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                            <td align="center" style="padding: 18px 20px; border-top:1px solid #f0f2f5; font-size:11px; color:#999;">
                                © 2025 FileMoon Inc. — Secure File Sharing Service<br/>
                                <a href="https://filemoon.com" style="color:#1565d8; text-decoration:none;">www.filemoon.com</a>
                            </td>
                            </tr>
                        </table>

                        </td>
                    </tr>
                    </table>

                </body>
                </html>`
}

const shareFile = async (req, res) => {
    try {
        const { email, fileId } = req.body;
        const link = `${process.env.DOMAIN}/api/file/download/${fileId}`
        const options = {
            from: process.env.SMTP_EMAIL,
            to: email,
            subject: 'Confidential document shared with you via FileMoon',
            html: getEmailTemplate(link)
        };
        const payload = {
            user: req.user.id,
            receiverEmail: email,
            file: fileId,
        }
        await conn.sendMail(options);
        await ShareModel.create(payload)
        res.status(200).json({ message: 'Email sent successfully!' });
    } catch (error) {
        console.error("Email send error:", error);
        res.status(500).json({ message: error.message });
    }
};

const fetchShared = async (req, res) => {
    try {
        const { limit } = req.query
        const history = await ShareModel.find({ user: req.user.id }).populate('file', 'filename size').sort({ createdAt: -1 }).limit(limit)
        res.status(200).json(history)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

module.exports = { shareFile, fetchShared };
