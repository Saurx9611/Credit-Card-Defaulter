const mongoose = require('mongoose');

const predictionLogSchema = new mongoose.Schema({
    timestamp: { type: Date, default: Date.now },
    requestPayload: { type: Object, required: true },
    mlResponse: {
        risk_score: Number,
        prediction: Number,
        shap_values: Object
    },
    latencyMs: { type: Number, required: true },
    clientIp: { type: String }
});

module.exports = mongoose.model('PredictionLog', predictionLogSchema);