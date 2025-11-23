const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// 1. WhatsApp Client එක පණ ගන්වනවා
const client = new Client({
    authStrategy: new LocalAuth(), // QR එක එක පාරයි Scan කරන්න ඕන
    puppeteer: { headless: true }
});

// QR Code එක පෙන්නන්න
client.on('qr', (qr) => {
    console.log('SCAN THIS QR CODE WITH YOUR WHATSAPP:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ WhatsApp Client is Ready!');
});

client.initialize();

// 2. PHP වලින් Data ගන්න API එකක් හදනවා
app.post('/send-message', async (req, res) => {
    const { phone, message } = req.body;

    if (!phone || !message) {
        return res.status(400).json({ error: 'Phone and Message required' });
    }

    try {
        // Phone Number Formatting (9471XXXXXXX -> 9471XXXXXXX@c.us)
        const chatId = phone.substring(1) + "@c.us"; // Assuming phone comes as "+94..." from PHP helper
        
        // Message යවනවා
        await client.sendMessage(chatId, message);
        console.log(`Message sent to ${phone}`);
        res.json({ success: true, message: 'Message sent successfully' });

    } catch (error) {
        console.error("Failed to send:", error);
        res.status(500).json({ success: false, error: error.toString() });
    }
});

// Server එක Run කරනවා (Port 3000)
app.listen(3000, () => {
    console.log('🚀 WhatsApp Server running on http://localhost:3000');
});