import axios from 'axios';

const API = axios.create({
  baseURL: 'https://sup30-backend.onrender.com',  // ✅ This makes API.post('/auth/signup') → http://localhost:5000/api/auth/signup
});

export default API;
