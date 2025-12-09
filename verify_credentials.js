require('dotenv').config();
const plivo = require('plivo');

const client = new plivo.Client(process.env.PLIVO_AUTH_ID, process.env.PLIVO_AUTH_TOKEN);

async function verify() {
    try {
        console.log('Verifying credentials...');
        const account = await client.accounts.get();
        console.log('Account Name:', account.name);
        console.log('Account Type:', account.type);

        console.log('\nFetching phone numbers...');
        const numbers = await client.numbers.list();
        if (numbers.length > 0) {
            console.log('Found numbers:', numbers.map(n => n.number));
            console.log('Using first number as SOURCE_PHONE_NUMBER:', numbers[0].number);
        } else {
            console.log('No phone numbers found on this account.');
        }
    } catch (error) {
        console.error('Verification failed:', error.message);
    }
}

verify();
