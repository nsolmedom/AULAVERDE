const https = require('https');

const apiKey = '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';
const data = JSON.stringify({
    model: 'deepseek/deepseek-chat',
    messages: [
        {
            role: 'system',
            content: 'Eres un experto en agronomía y educación. Genera un módulo educativo completo sobre "Maíz" con 1 nivel. Responde SOLO con JSON.'
        },
        {
            role: 'user',
            content: 'Genera el módulo.'
        }
    ],
    response_format: { type: 'json_object' },
    max_tokens: 500
});

const options = {
    hostname: 'openrouter.ai',
    path: '/api/v1/chat/completions',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
    }
};

const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Body:', body);
    });
});

req.on('error', (e) => {
    console.error('Error:', e);
});

req.write(data);
req.end();
