const asyncHandler = require('../middleware/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const Settings = require('../models/Settings');

const getSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  res.status(200).json(new ApiResponse(settings));
});

const updateSettings = asyncHandler(async (req, res) => {
  const { restaurantName, logoUrl, address, phone, primaryColor, taxPercent, currency } = req.body;

  const update = {};
  if (restaurantName !== undefined) update.restaurantName = restaurantName;
  if (logoUrl !== undefined) update.logoUrl = logoUrl;
  if (address !== undefined) update.address = address;
  if (phone !== undefined) update.phone = phone;
  if (primaryColor !== undefined) update.primaryColor = primaryColor;
  if (taxPercent !== undefined) update.taxPercent = taxPercent;
  if (currency !== undefined) update.currency = currency;

  const settings = await Settings.findOneAndUpdate({}, update, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true,
  });

  res.status(200).json(new ApiResponse(settings, 'Settings updated successfully'));
});

module.exports = { getSettings, updateSettings };
