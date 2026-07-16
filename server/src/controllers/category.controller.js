const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Category = require('../models/Category');
const { saveFile } = require('../middleware/upload.middleware');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  res.status(200).json(new ApiResponse(categories));
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, order, isActive } = req.body;

  if (!name) {
    throw new ApiError(400, 'name is required');
  }

  const image = req.file ? await saveFile(req.file) : '';

  const category = await Category.create({
    name,
    image,
    order: order !== undefined ? order : 0,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json(new ApiResponse(category, 'Category created successfully'));
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const { name, order, isActive } = req.body;

  if (name !== undefined) category.name = name;
  if (order !== undefined) category.order = order;
  if (isActive !== undefined) category.isActive = isActive;
  if (req.file) category.image = await saveFile(req.file);

  await category.save();

  res.status(200).json(new ApiResponse(category, 'Category updated successfully'));
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  res.status(200).json(new ApiResponse(category, 'Category deleted successfully'));
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
