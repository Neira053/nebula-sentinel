const http = require('http');

const TOTAL_REQUESTS = 15;
const TARGET_URL = 'http://localhost:3000/api/data';

console.log(`\n🔥 INITIALIZING AUTOMATED ATTACK: ${TOTAL_REQUESTS} Requests`);
console.log(`-----------------------------------------------`);

let completed = 0;

for (let i = 1; i <= TOTAL_REQUESTS; i++) {
    http.get(TARGET_URL, (res) => {
        const { statusCode } = res;
        
        if (statusCode === 200) {
            console.log(`✅ Request #${i}: [200 OK] - Request Allowed`);
        } else if (statusCode === 429) {
            console.log(`🚫 Request #${i}: [429 BLOCKED] - Rate Limit Active`);
        }

        completed++;
        if (completed === TOTAL_REQUESTS) {
            console.log(`-----------------------------------------------`);
            console.log(`✨ Attack Simulation Complete.\n`);
        }
    }).on('error', (e) => {
        console.error(`❌ Request #${i} failed: ${e.message}`);
    });
}