const mongoose = require("mongoose");

const healthCheck = (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
        status: dbReady ? "ok" : "degraded",
        db: dbReady ? "connected" : "disconnected",
        uptime: Math.floor(process.uptime()),
    });
};

module.exports = healthCheck;