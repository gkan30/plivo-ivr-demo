require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const plivo = require('plivo');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Helper to get Base URL
const getBaseUrl = (req) => {
    if (process.env.APP_URL) return process.env.APP_URL;
    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.get('host');
    return `${protocol}://${host}`;
};

// Plivo Client
const client = new plivo.Client(process.env.PLIVO_AUTH_ID, process.env.PLIVO_AUTH_TOKEN);

// Routes

// 1. Initiate Outbound Call
app.post('/initiate-call', async (req, res) => {
    const { phoneNumber, forwardingNumber } = req.body;
    const fromNumber = process.env.SOURCE_PHONE_NUMBER;
    const baseUrl = getBaseUrl(req);

    // Append forwardingNumber to the answer_url as a query param
    // We encode it to ensure it's safe for the URL
    let answerUrl = `${baseUrl}/ivr/level1`;
    if (forwardingNumber) {
        answerUrl += `?forwardingNumber=${encodeURIComponent(forwardingNumber)}`;
    }

    if (!phoneNumber) {
        return res.status(400).json({ error: 'Phone number is required' });
    }

    console.log('Generated answerUrl:', answerUrl); // Debug log

    try {
        const response = await client.calls.create(
            fromNumber,
            phoneNumber,
            answerUrl,
            {
                answerMethod: 'POST'
            }
        );
        console.log('Call initiated:', response);
        res.json({ message: 'Call initiated', callUuid: response.requestUuid });
    } catch (error) {
        console.error('Error initiating call:', error);
        // Return the answerUrl in the error details for debugging
        res.status(500).json({
            error: 'Failed to initiate call',
            details: error.message,
            debug_answerUrl: answerUrl,
            debug_appUrl: process.env.APP_URL
        });
    }
});

// 2. Level 1 IVR - Language Selection
app.all('/ivr/level1', (req, res) => {
    const forwardingNumber = req.query.forwardingNumber;
    const response = new plivo.Response();
    const baseUrl = getBaseUrl(req);

    // Construct action URL for Level 2, preserving the forwardingNumber
    let actionUrl = `${baseUrl}/ivr/level2`;
    if (forwardingNumber) {
        actionUrl += `?forwardingNumber=${encodeURIComponent(forwardingNumber)}`;
    }

    const getDigits = response.addGetInput({
        action: actionUrl,
        method: 'POST',
        digitEndTimeout: 5,
        numDigits: 1
    });

    getDigits.addSpeak('Press 1 for English. Press 2 for Spanish.');

    // If no input, repeat
    response.addSpeak('We did not receive any input. Goodbye.');

    res.set('Content-Type', 'text/xml');
    res.send(response.toXML());
});

// 3. Level 2 IVR - Action Selection
app.all('/ivr/level2', (req, res) => {
    const digits = req.body.Digits || req.query.Digits; // Handle GET params too
    const forwardingNumber = req.query.forwardingNumber;
    const response = new plivo.Response();
    const baseUrl = getBaseUrl(req);

    if (digits === '1' || digits === '2') {
        const language = digits === '1' ? 'English' : 'Spanish';
        // Note: For a real app, we'd use the language to select audio prompts.

        // Construct action URL for final action, preserving forwardingNumber
        let actionUrl = `${baseUrl}/ivr/action`;
        if (forwardingNumber) {
            actionUrl += `?forwardingNumber=${encodeURIComponent(forwardingNumber)}`;
        }

        const getDigits = response.addGetInput({
            action: actionUrl,
            method: 'POST',
            digitEndTimeout: 5,
            numDigits: 1
        });

        getDigits.addSpeak('Press 1 to listen to a message. Press 2 to speak with an associate.');

        response.addSpeak('We did not receive any input. Goodbye.');
    } else {
        response.addSpeak('Invalid input.');
        // Redirect back to Level 1, preserving param
        let redirectUrl = `${baseUrl}/ivr/level1`;
        if (forwardingNumber) {
            redirectUrl += `?forwardingNumber=${encodeURIComponent(forwardingNumber)}`;
        }
        response.addRedirect(redirectUrl);
    }

    res.set('Content-Type', 'text/xml');
    res.send(response.toXML());
});

// 4. Action Handler
app.all('/ivr/action', (req, res) => {
    const digits = req.body.Digits || req.query.Digits;
    const forwardingNumber = req.query.forwardingNumber || process.env.FORWARDING_NUMBER; // Fallback to env if not provided
    const response = new plivo.Response();

    if (digits === '1') {
        // Play audio message
        // Using a sample MP3 from Plivo or a public URL
        response.addPlay('https://s3.amazonaws.com/plivocloud/Trumpet.mp3');
    } else if (digits === '2') {
        // Forward to associate
        if (forwardingNumber) {
            response.addSpeak('Connecting you to an associate.');
            response.addDial({
                callerId: process.env.SOURCE_PHONE_NUMBER
            }).addNumber(forwardingNumber);
        } else {
            response.addSpeak('Sorry, no forwarding number is configured.');
        }
    } else {
        response.addSpeak('Invalid input.');
        // Redirect back to Level 2
        const baseUrl = getBaseUrl(req);
        let redirectUrl = `${baseUrl}/ivr/level2`;
        // Note: We need to re-encode the param if we redirect
        if (req.query.forwardingNumber) {
            redirectUrl += `?forwardingNumber=${encodeURIComponent(req.query.forwardingNumber)}`;
        }
        response.addRedirect(redirectUrl);
    }

    res.set('Content-Type', 'text/xml');
    res.send(response.toXML());
});

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

module.exports = app;
