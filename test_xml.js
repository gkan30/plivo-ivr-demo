const plivo = require('plivo');

function testLevel1XML() {
    const response = new plivo.Response();
    const baseUrl = 'https://example.com';
    const forwardingNumber = '1234567890';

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

    response.addSpeak('We did not receive any input. Goodbye.');

    console.log('--- Level 1 XML ---');
    console.log(response.toXML());
}

testLevel1XML();
