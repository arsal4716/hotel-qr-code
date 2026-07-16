const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');
const { saveFile } = require('../middleware/upload.middleware');

const getMenuItems = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {};

  if (category) {
    const categoryDoc = await Category.findOne({ slug: category });
    if (!categoryDoc) {
      return res.status(200).json(new ApiResponse([]));
    }
    filter.category = categoryDoc._id;
  }

  const items = await MenuItem.find(filter).populate('category').sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(items));
});

const getMenuItemById = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id).populate('category');
  if (!item) {
    throw new ApiError(404, 'Menu item not found');
  }
  res.status(200).json(new ApiResponse(item));
});

const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, price, category, rating, isAvailable, isVeg } = req.body;

  if (!name || price === undefined || !category) {
    throw new ApiError(400, 'name, price and category are required');
  }

  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) {
    throw new ApiError(400, 'Invalid category');
  }

  const image = req.file ? await saveFile(req.file) : '';

  const item = await MenuItem.create({
    name,
    description,
    price,
    category,
    image,
    rating: rating !== undefined ? rating : 4.5,
    isAvailable: isAvailable !== undefined ? isAvailable : true,
    isVeg: isVeg !== undefined ? isVeg : false,
  });

  res.status(201).json(new ApiResponse(item, 'Menu item created successfully'));
});

const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Menu item not found');
  }

  const { name, description, price, category, rating, isAvailable, isVeg } = req.body;

  if (category !== undefined) {
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      throw new ApiError(400, 'Invalid category');
    }
    item.category = category;
  }

  if (name !== undefined) item.name = name;
  if (description !== undefined) item.description = description;
  if (price !== undefined) item.price = price;
  if (rating !== undefined) item.rating = rating;
  if (isAvailable !== undefined) item.isAvailable = isAvailable;
  if (isVeg !== undefined) item.isVeg = isVeg;
  if (req.file) item.image = await saveFile(req.file);

  await item.save();

  res.status(200).json(new ApiResponse(item, 'Menu item updated successfully'));
});

const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Menu item not found');
  }
  res.status(200).json(new ApiResponse(item, 'Menu item deleted successfully'));
});

module.exports = {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
