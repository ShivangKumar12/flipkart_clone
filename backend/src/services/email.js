const nodemailer = require('nodemailer');

// Create transporter - uses Ethereal (fake SMTP) for dev, real SMTP in production
let transporter;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    // Production SMTP
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Dev: use Ethereal fake SMTP (emails viewable at ethereal.email)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('📧 Email test account:', testAccount.user);
  }

  return transporter;
}

async function sendOrderConfirmationEmail(order, userEmail, userName) {
  try {
    const transport = await getTransporter();
    const addr = order.shippingAddress || {};

    const itemsHtml = order.orderItems.map(item => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;">
          <img src="${item.product.image}" width="50" height="50" style="object-fit:contain;" />
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;">${item.product.title}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;">x${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;font-weight:600;">₹${Math.round(item.priceAtPurchase * item.quantity).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    const html = `
    <div style="font-family:'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;background:#fff;">
      <div style="background:#2874f0;padding:20px 30px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;font-style:italic;">Flipkart</h1>
      </div>

      <div style="padding:30px;">
        <div style="background:#e8f5e9;padding:20px;border-radius:8px;text-align:center;margin-bottom:24px;">
          <h2 style="color:#2e7d32;margin:0 0 8px;">Order Confirmed! ✅</h2>
          <p style="color:#4caf50;margin:0;">Thank you for shopping with us, ${userName || 'Customer'}!</p>
        </div>

        <div style="background:#f5f5f5;padding:16px 20px;border-radius:6px;margin-bottom:24px;">
          <table style="width:100%;">
            <tr>
              <td style="color:#878787;font-size:12px;text-transform:uppercase;">Order ID</td>
              <td style="color:#878787;font-size:12px;text-transform:uppercase;">Order Date</td>
              <td style="color:#878787;font-size:12px;text-transform:uppercase;">Total</td>
            </tr>
            <tr>
              <td style="font-weight:700;color:#2874f0;">${order.id.substring(0, 8).toUpperCase()}</td>
              <td>${new Date(order.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'short', day:'numeric' })}</td>
              <td style="font-weight:700;font-size:16px;">₹${Math.round(order.totalAmount).toLocaleString('en-IN')}</td>
            </tr>
          </table>
        </div>

        <h3 style="font-size:14px;color:#212121;border-bottom:1px solid #eee;padding-bottom:8px;">Order Items</h3>
        <table style="width:100%;border-collapse:collapse;">
          ${itemsHtml}
        </table>

        <h3 style="font-size:14px;color:#212121;border-bottom:1px solid #eee;padding-bottom:8px;margin-top:24px;">Delivery Address</h3>
        <p style="color:#212121;line-height:1.6;margin:0;">
          <strong>${addr.name || ''}</strong><br/>
          ${addr.address || ''}, ${addr.locality || ''}<br/>
          ${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}<br/>
          Phone: ${addr.phone || ''}
        </p>

        <div style="margin-top:30px;text-align:center;">
          <a href="http://localhost:5173/orders" style="background:#2874f0;color:#fff;padding:12px 32px;border-radius:3px;text-decoration:none;font-weight:600;display:inline-block;">View Order</a>
        </div>
      </div>

      <div style="background:#172337;padding:20px;text-align:center;color:#fff;font-size:12px;">
        <p style="margin:0;">Flipkart Clone — Built with ❤️</p>
      </div>
    </div>`;

    const info = await transport.sendMail({
      from: '"Flipkart Clone" <noreply@flipkart-clone.com>',
      to: userEmail,
      subject: `Order Confirmed — ${order.id.substring(0, 8).toUpperCase()}`,
      html,
    });

    console.log('📧 Order email sent:', info.messageId);
    // For Ethereal test accounts, show preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('📧 Preview URL:', previewUrl);
    }
    return true;
  } catch (error) {
    console.error('📧 Email send error:', error.message);
    return false;
  }
}

module.exports = { sendOrderConfirmationEmail };
