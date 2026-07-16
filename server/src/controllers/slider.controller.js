const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Slider = require('../models/Slider');
const { saveFile } = require('../middleware/upload.middleware');

const getSliders = asyncHandler(async (req, res) => {
  const sliders = await Slider.find().sort({ order: 1, createdAt: -1 });
  res.status(200).json(new ApiResponse(sliders));
});

const createSlider = asyncHandler(async (req, res) => {
  const { title, subtitle, order, isActive } = req.body;

  const image = req.file ? await saveFile(req.file) : '';
  if (!image) {
    throw new ApiError(400, 'image is required');
  }

  const slider = await Slider.create({
    title,
    subtitle,
    order: order !== undefined ? order : 0,
    isActive: isActive !== undefined ? isActive : true,
    image,
  });

  res.status(201).json(new ApiResponse(slider, 'Slider created successfully'));
});

const updateSlider = asyncHandler(async (req, res) => {
  const slider = await Slider.findById(req.params.id);
  if (!slider) {
    throw new ApiError(404, 'Slider not found');
  }

  const { title, subtitle, order, isActive } = req.body;

  if (title !== undefined) slider.title = title;
  if (subtitle !== undefined) slider.subtitle = subtitle;
  if (order !== undefined) slider.order = order;
  if (isActive !== undefined) slider.isActive = isActive;
  if (req.file) slider.image = await saveFile(req.file);

  await slider.save();

  res.status(200).json(new ApiResponse(slider, 'Slider updated successfully'));
});

const deleteSlider = asyncHandler(async (req, res) => {
  const slider = await Slider.findByIdAndDelete(req.params.id);
  if (!slider) {
    throw new ApiError(404, 'Slider not found');
  }
  res.status(200).json(new ApiResponse(slider, 'Slider deleted successfully'));
});

module.exports = { getSliders, createSlider, updateSlider, deleteSlider };
