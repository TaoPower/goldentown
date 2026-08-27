require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

const startServer = (port) => {
    const server = app.listen(port, () => {
        console.log(`====================================================`);
        console.log(`  GOLDEN TOWN Server running on http://localhost:${port}`);
        console.log(`====================================================`);
    }).on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.log(`Port ${port} in use, trying port ${port + 1}...`);
            startServer(port + 1);
        } else {
            console.error('Server error:', err);
        }
    });
};

startServer(PORT);

