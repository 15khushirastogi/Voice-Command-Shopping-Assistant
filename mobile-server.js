const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const port = 8000;

// Get local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const interface of interfaces[name]) {
            if (interface.family === 'IPv4' && !interface.internal) {
                return interface.address;
            }
        }
    }
    return 'localhost';
}

const localIP = getLocalIP();

// MIME types
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    let filePath = req.url === '/' ? '/react-app.html' : req.url;
    filePath = path.join(__dirname, filePath);
    
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'text/plain';
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - File Not Found</h1>');
            } else {
                res.writeHead(500);
                res.end('Server Error');
            }
        } else {
            res.writeHead(200, { 
                'Content-Type': contentType,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization'
            });
            res.end(content);
        }
    });
});

server.listen(port, '0.0.0.0', () => {
    console.log('\x1b[32m%s\x1b[0m', '🚀 Voice Command Shopping Assistant Server Started!');
    console.log('\x1b[36m%s\x1b[0m', `📱 Local access: http://localhost:${port}/`);
    console.log('\x1b[33m%s\x1b[0m', `📱 Mobile access: http://${localIP}:${port}/`);
    console.log('\x1b[32m%s\x1b[0m', '💡 Use the mobile URL to access from your phone on the same network');
    console.log('\x1b[90m%s\x1b[0m', 'Press Ctrl+C to stop the server');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log('\x1b[31m%s\x1b[0m', `❌ Port ${port} is already in use. Please stop other servers first.`);
    } else {
        console.log('\x1b[31m%s\x1b[0m', `❌ Server error: ${err.message}`);
    }
});