const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Table = require('../models/Table');
const { generateTableQRCode } = require('../services/qrcode.service');

const getTables = asyncHandler(async (req, res) => {
  const tables = await Table.find().sort({ tableNumber: 1 });
  res.status(200).json(new ApiResponse(tables));
});

const getTableByNumber = asyncHandler(async (req, res) => {
  const tableNumber = Number(req.params.tableNumber);
  const table = await Table.findOne({ tableNumber });
  if (!table) {
    throw new ApiError(404, `Table ${req.params.tableNumber} not found`);
  }
  res.status(200).json(new ApiResponse(table));
});

const createTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity } = req.body;

  if (tableNumber === undefined || tableNumber === null) {
    throw new ApiError(400, 'tableNumber is required');
  }

  const existing = await Table.findOne({ tableNumber });
  if (existing) {
    throw new ApiError(409, `Table ${tableNumber} already exists`);
  }

  const qrCodeDataUrl = await generateTableQRCode(tableNumber);

  const table = await Table.create({
    tableNumber,
    capacity: capacity || 2,
    qrCodeDataUrl,
  });

  res.status(201).json(new ApiResponse(table, 'Table created successfully'));
});

const updateTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity, status } = req.body;

  const table = await Table.findById(req.params.id);
  if (!table) {
    throw new ApiError(404, 'Table not found');
  }

  let regenerateQr = false;
  if (tableNumber !== undefined && tableNumber !== table.tableNumber) {
    const existing = await Table.findOne({ tableNumber, _id: { $ne: table._id } });
    if (existing) {
      throw new ApiError(409, `Table ${tableNumber} already exists`);
    }
    table.tableNumber = tableNumber;
    regenerateQr = true;
  }

  if (capacity !== undefined) table.capacity = capacity;
  if (status !== undefined) table.status = status;

  if (regenerateQr) {
    table.qrCodeDataUrl = await generateTableQRCode(table.tableNumber);
  }

  await table.save();

  const io = req.app.get('io');
  if (io) io.to('admin').emit('table:update', table);

  res.status(200).json(new ApiResponse(table, 'Table updated successfully'));
});

const deleteTable = asyncHandler(async (req, res) => {
  const table = await Table.findByIdAndDelete(req.params.id);
  if (!table) {
    throw new ApiError(404, 'Table not found');
  }
  res.status(200).json(new ApiResponse(table, 'Table deleted successfully'));
});

const getTableQrCode = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id);
  if (!table) {
    throw new ApiError(404, 'Table not found');
  }

  const qrCodeDataUrl = await generateTableQRCode(table.tableNumber);
  table.qrCodeDataUrl = qrCodeDataUrl;
  await table.save();

  res.status(200).json(new ApiResponse({ qrCodeDataUrl }, 'QR code regenerated'));
});

module.exports = {
  getTables,
  getTableByNumber,
  createTable,
  updateTable,
  deleteTable,
  getTableQrCode,
};
