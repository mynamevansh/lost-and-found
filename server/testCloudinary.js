// testCloudinary.js
require('dotenv').config();
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary from your .env variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Test the connection
cloudinary.api.ping()
  .then(res => console.log('✅ Cloudinary connected successfully:', res))
  .catch(err => console.error('❌ Cloudinary connection failed:', err));
