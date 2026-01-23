const express = require('express');
const redis = require('redis');
const http = require('http');
const { Server } = require('socket.io');
const os = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- 1. REDIS CONFIGURATION (Updated for Cloud) ---
// This checks if a cloud REDIS_URL exists; otherwise, it uses your local one.
const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const client = redis.createClient({ 
    url: REDIS_URL,
    socket: {
        // Essential for Upstash/Cloud connections to prevent timeouts
        reconnectStrategy: retries => Math.min(retries * 50, 500)
    }
});

client.on('error', (err) => console.log('❌ Redis Error:', err));

app.use(express.static('public'));

let simulationMode = false; 

async function startProject() {
    await client.connect();
    console.log("✅ NEBULA CORE: Redis Connected");

    // --- 2. SMART DYNAMIC RATE LIMITER ---
    const rateLimiter = async (req, res, next) => {
        // Fix for Cloud: Render/Netlify use 'x-forwarded-for' to show the real User IP
        let userIp = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress || "127.0.0.1";
        
        // Clean up IP formatting
        if (userIp === '::1' || userIp.includes('127.0.0.1')) userIp = '127.0.0.1'; 

        const limit = simulationMode ? 3 : 10;
        const window = 60;

        try {
            const currentRequests = await client.incr(userIp);
            if (currentRequests === 1) await client.expire(userIp, window);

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
    app.get('/api/data', rateLimiter, (req, res) => {
        res.json({ success: true, message: "Secure Data Accessed" });
    });

    app.get('/simulate-stress', (req, res) => {
        simulationMode = !simulationMode;
        console.log(`⚠️ STRESS SIMULATION: ${simulationMode ? 'ON' : 'OFF'}`);
        res.json({ stressed: simulationMode });
    });

    // --- 4. PORT CONFIGURATION (Updated for Cloud) ---
    // Render and Netlify provide a PORT variable. We must use it.
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, () => {
        console.log(`\n🚀 NEBULA SENTINEL RUNNING ON PORT ${PORT}`);
    });
}

startProject();