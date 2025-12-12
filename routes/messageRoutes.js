const express = require('express');
const router = express.Router();
const { sendMessageToUser, registerPhoneNumber } = require('../controllers/messageController');

router.post('/register-phone', registerPhoneNumber);
router.post('/send-message', sendMessageToUser);

module.exports = router;
