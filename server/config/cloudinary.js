const cloudinary = require('cloudinary').v2;

const configureCloudinary = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const configured = Boolean(cloudName && apiKey && apiSecret);
  if (configured) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }
  return configured;
};

configureCloudinary();

module.exports = {
  cloudinary,
  configureCloudinary,
  isCloudinaryConfigured: () => configureCloudinary(),
};
