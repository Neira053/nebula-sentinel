const express = require('express');
const redis = require('redis');
const http = require('http');
const { Server } = require('socket.io');
const os = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- 1. REDIS CONFIGURATION ---
const client = redis.createClient({ url: 'redis://127.0.0.1:6379' });
client.on('error', (err) => console.log('❌ Redis Error:', err));

app.use(express.static('public'));

let simulationMode = false; // Demo toggle for Stress Mode

async function startProject() {
    await client.connect();
    console.log("✅ NEBULA CORE: Redis Connected");

    // --- 2. SMART DYNAMIC RATE LIMITER ---
    // ... (Previous imports and setup stay the same)

const rateLimiter = async (req, res, next) => {
    let userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || "127.0.0.1";
    if (userIp === '::1' || userIp.includes('127.0.0.1')) userIp = '127.0.0.1'; 

    const limit = simulationMode ? 3 : 10;
    const window = 60;

    try {
        const currentRequests = await client.incr(userIp);
        if (currentRequests === 1) await client.expire(userIp, window);

        // PROFESSIONAL HEADERS (Add these to impress recruiters!)
        res.setHeader('X-RateLimit-Limit', limit);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - currentRequests));

        const isBlocked = currentRequests > limit;
        const status = isBlocked ? 'BLOCKED' : 'ALLOWED';

        io.emit('traffic-event', {
            ip: userIp, status: status,
            load: simulationMode ? 89.4 : 14.2,
            count: currentRequests, limit: limit
        });

        if (isBlocked) {
            return res.status(429).json({ 
                error: "Too Many Requests", 
                retry_after: "60s",
                system_status: "Degraded Performance" 
            });
        }
        next();
    } catch (err) { next(); }
};
    // --- 3. ROUTES ---
    
    // The "Protected" API Route
    app.get('/api/data', rateLimiter, (req, res) => {
        res.json({ success: true, message: "Secure Data Accessed" });
    });

    // Toggle for Demo Simulation
    app.get('/simulate-stress', (req, res) => {
        simulationMode = !simulationMode;
        console.log(`⚠️ STRESS SIMULATION: ${simulationMode ? 'ON' : 'OFF'}`);
        res.json({ stressed: simulationMode });
    });

    const PORT = 3000;
    server.listen(PORT, () => {
        console.log(`\n🚀 NEBULA SENTINEL RUNNING`);
        console.log(`📊 DASHBOARD: http://localhost:${PORT}`);
        console.log(`📡 API TO TEST: http://localhost:${PORT}/api/data\n`);
    });
}

startProject();