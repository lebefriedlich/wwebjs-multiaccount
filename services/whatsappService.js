const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const prisma = require('../utils/prismaClient');

let clients = {};

const initializeClient = (phoneNumber) => {
  const client = new Client({
    authStrategy: new LocalAuth({ clientId: phoneNumber }),
    puppeteer: {
      headless: true,
    }
  });

  // Listener dipasang sebelum initialize()
  client.on('qr', async (qr) => {
    const base64qr = await qrcode.toDataURL(qr);
    client.emit('qr_code_generated', base64qr, phoneNumber);
    console.log("QR untuk", phoneNumber, "dikirim. Scan segera.");
  });

  client.on('ready', () => {
    console.log(`WhatsApp ${phoneNumber} siap digunakan.`);
  });

  client.on('authenticated', async () => {
    console.log(`WhatsApp ${phoneNumber} berhasil login.`);

    // Update status isActive menjadi true setelah login berhasil
    await prisma.phoneRole.updateMany({
      where: {
        phone: phoneNumber,
      },
      data: {
        isActive: true,  // Menandakan bahwa nomor telepon sudah aktif
      },
    });

    console.log(`Status isActive untuk ${phoneNumber} telah diupdate.`);
  });

  client.initialize();
  clients[phoneNumber] = client;
};

const initializeClients = (phones) => {
  phones.forEach(phone => {
    if (!clients[phone]) initializeClient(phone);
  });
};

module.exports = { initializeClients, clients };
