const ngrok = require('ngrok');
const fs = require('fs');

(async function () {
    try {
        console.log('Starting ngrok...');
        const url = await ngrok.connect({
            addr: 3000,
            onStatusChange: status => console.log('Ngrok status:', status),
            onLogEvent: data => console.log('Ngrok log:', data),
        });
        console.log('Ngrok URL:', url);
        fs.writeFileSync('ngrok_url.txt', url);

        // Keep process alive
        setInterval(() => { }, 10000);
    } catch (error) {
        console.error('Error starting ngrok:', error);
        process.exit(1);
    }
})();
