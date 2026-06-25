require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const PredictionLog = require('./models/PredictionLog');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// 2. The API Gateway Endpoint
app.post('/api/predict', async (req, res) => {
    try {
        const startTime = Date.now();
        const payload = req.body;

        // A. Forward request to FastAPI Microservice
        const mlResponse = await axios.post(process.env.FASTAPI_URL, payload);
        
        const latencyMs = Date.now() - startTime;
        console.log(`⚡ FastAPI Inference Time: ${latencyMs}ms`);

        // B. Asynchronously log telemetry to MongoDB (Don't await this, let it happen in background)
        PredictionLog.create({
            requestPayload: payload,
            mlResponse: mlResponse.data,
            latencyMs: latencyMs,
            clientIp: req.ip
        }).catch(err => console.error("Telemetry Logging Error:", err));

        // C. Send response back to the React Frontend
        res.status(200).json({
            success: true,
            data: mlResponse.data,
            meta: { latencyMs }
        });

    } catch (error) {
        console.error("Gateway Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to communicate with ML Microservice.",
            details: error.response ? error.response.data : error.message
        });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Node.js API Gateway running on http://localhost:${PORT}`));