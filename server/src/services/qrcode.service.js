const QRCode = require('qrcode');

const generateTableQRCode = async (tableNumber) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const url = `${clientUrl}/table/${tableNumber}`;
  const dataUrl = await QRCode.toDataURL(url, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 320,
  });
  return dataUrl;
};

module.exports = { generateTableQRCode };
