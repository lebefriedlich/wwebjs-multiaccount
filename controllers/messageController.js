const prisma = require('../utils/prismaClient');
const { initializeClients, clients } = require('../services/whatsappService');

// Fungsi untuk mendaftarkan nomor dan role
const registerPhoneNumber = async (req, reply) => {
  const { phone, role } = req.body;

  if (!phone || !role)
    return reply.status(400).send({ error: "Phone and role required" });

  // Cek database
  const existing = await prisma.phoneRole.findFirst({
    where: {
      phone: phone,
      role: role
    }
  });
  if (existing)
    return reply.status(400).send({ error: "Phone already registered" });

  // 1. Bersihkan karakter non-digit dan non-@c.us
  let cleanedPhone = phone.replace(/[+\s-]/g, '');

  // 2. Konversi format lokal (08) ke internasional (628)
  if (cleanedPhone.startsWith('08')) {
    cleanedPhone = '62' + cleanedPhone.substring(1); // Ganti 0 dengan 62
  }

  // Simpan role
  await prisma.phoneRole.create({
    data: { phone: cleanedPhone, role }
  });

  // Inisialisasi client
  initializeClients([cleanedPhone]);
  // Pastikan listener *dipasang dulu* sebelum QR muncul
  clients[cleanedPhone].once('qr_code_generated', (qr, pn) => {
    return reply.send({
      status: "Waiting for scan...",
      phone: pn,
      qrCode: qr
    });
  });
};


// Fungsi untuk mengirimkan pesan berdasarkan nomor dan role
const sendMessageToUser = async (req, reply) => {
  const { phone, message, role } = req.body;

  const sender = await prisma.phoneRole.findFirst({ where: { role } });
  if (!sender)
    return reply.status(404).send({ error: "Sender role not found" });

  const senderClient = clients[sender.phone];

  if (!senderClient || !senderClient.info || !senderClient.info.wid)
    return reply.status(500).send({ error: "Sender WA not authenticated" });

  // 1. Bersihkan karakter non-digit dan non-@c.us
  let cleanedPhone = phone.replace(/[+\s-]/g, '');

  // 2. Konversi format lokal (08) ke internasional (628)
  if (cleanedPhone.startsWith('08')) {
    cleanedPhone = '62' + cleanedPhone.substring(1); // Ganti 0 dengan 62
  }

  // 3. Tambahkan sufiks @c.us jika belum ada
  const targetNumber = cleanedPhone.includes("@c.us") ? cleanedPhone : `${cleanedPhone}@c.us`;

  try {
    await senderClient.sendMessage(targetNumber, message);
    return reply.send({ status: "Message sent successfully" });
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ error: "Failed to send message" });
  }
};


module.exports = {
  registerPhoneNumber,
  sendMessageToUser
};
