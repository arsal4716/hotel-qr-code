const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Offer = require('../models/Offer');
const { saveFile } = require('../middleware/upload.middleware');

const getOffers = asyncHandler(async (req, res) => {
  const offers = await Offer.find().sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(offers));
});

const createOffer = asyncHandler(async (req, res) => {
  const { title, description, discountPercent, isActive, expiresAt } = req.body;

  if (!title) {
    throw new ApiError(400, 'title is required');
  }

  const image = req.file ? await saveFile(req.file) : '';

  const offer = await Offer.create({
    title,
    description,
    discountPercent: discountPercent || 0,
    isActive: isActive !== undefined ? isActive : true,
    expiresAt: expiresAt || undefined,
    image,
  });

  res.status(201).json(new ApiResponse(offer, 'Offer created successfully'));
});

const updateOffer = asyncHandler(async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) {
    throw new ApiError(404, 'Offer not found');
  }

  const { title, description, discountPercent, isActive, expiresAt } = req.body;

  if (title !== undefined) offer.title = title;
  if (description !== undefined) offer.description = description;
  if (discountPercent !== undefined) offer.discountPercent = discountPercent;
  if (isActive !== undefined) offer.isActive = isActive;
  if (expiresAt !== undefined) offer.expiresAt = expiresAt;
  if (req.file) offer.image = await saveFile(req.file);

  await offer.save();

  res.status(200).json(new ApiResponse(offer, 'Offer updated successfully'));
});

const deleteOffer = asyncHandler(async (req, res) => {
  const offer = await Offer.findByIdAndDelete(req.params.id);
  if (!offer) {
    throw new ApiError(404, 'Offer not found');
  }
  res.status(200).json(new ApiResponse(offer, 'Offer deleted successfully'));
});

module.exports = { getOffers, createOffer, updateOffer, deleteOffer };
