// testCloudinaryDebug.js
require('dotenv').config();
const cloudinary = require('cloudinary').v2;

console.log('🔍 Checking environment variables:');
console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY);
console.log('CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '***hidden***' : 'NOT SET');

// Configure Cloudinary from your .env variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('\n📡 Testing Cloudinary connection...\n');

// Test the connection
cloudinary.api.ping()
  .then(res => console.log('✅ Cloudinary connected successfully:', res))
  .catch(err => {
    console.error('❌ Cloudinary connection failed');
    console.error('Error message:', err.error?.message);
    console.error('HTTP code:', err.error?.http_code);
    console.error('\n💡 Troubleshooting:');
    console.error('1. Verify your API credentials in Cloudinary Dashboard');
    console.error('2. Make sure Cloud Name is correct: ' + process.env.CLOUDINARY_CLOUD_NAME);
    console.error('3. Check that API Key and Secret have no extra spaces');
    console.error('4. Try regenerating your API credentials if needed');
  });
