import axios from 'axios';

// Point to your Node.js API Gateway
const API_URL = 'http://localhost:5000/api/predict';

export const getPrediction = async (formData) => {
    try {
        const response = await axios.post(API_URL, formData);
        return response.data;
    } catch (error) {
        console.error("API Error:", error);
        throw error.response?.data?.message || "Failed to connect to the server.";
    }
};