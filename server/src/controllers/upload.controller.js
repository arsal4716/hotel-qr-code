const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { saveFile } = require('../middleware/upload.middleware');

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'image file is required');
  }

  const url = await saveFile(req.file);

  res.status(201).json(new ApiResponse({ url }, 'File uploaded successfully'));
});

module.exports = { uploadImage };
