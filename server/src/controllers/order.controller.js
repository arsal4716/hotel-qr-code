const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');

const ACTIVE_STATUSES = ['pending', 'accepted', 'preparing', 'ready'];

const createOrder = asyncHandler(async (req, res) => {
  const { tableNumber, items, notes } = req.body;

  if (tableNumber === undefined || tableNumber === null) {
    throw new ApiError(400, 'tableNumber is required');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'At least one item is required');
  }

  const menuItemIds = items.map((i) => i.menuItem);
  const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } });
  const menuItemMap = new Map(menuItems.map((m) => [m._id.toString(), m]));

  let totalAmount = 0;
  const orderItems = items.map((i) => {
    const menuItem = menuItemMap.get(String(i.menuItem));
    if (!menuItem) {
      throw new ApiError(400, `Menu item ${i.menuItem} not found`);
    }
    if (!menuItem.isAvailable) {
      throw new ApiError(400, `${menuItem.name} is currently unavailable`);
    }
    const quantity = Number(i.quantity) > 0 ? Number(i.quantity) : 1;
    totalAmount += menuItem.price * quantity;
    return {
      menuItem: menuItem._id,
      name: menuItem.name,
      price: menuItem.price,
      quantity,
      notes: i.notes || '',
    };
  });

  const order = await Order.create({
    tableNumber,
    items: orderItems,
    totalAmount,
    notes: notes || '',
  });

  await Table.findOneAndUpdate({ tableNumber }, { status: 'occupied' });

  const io = req.app.get('io');
  if (io) {
    io.to('admin').emit('order:new', order);
    const table = await Table.findOne({ tableNumber });
    if (table) io.to('admin').emit('table:update', table);
  }

  res.status(201).json(new ApiResponse(order, 'Order placed successfully'));
});

const getOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(orders));
});

const getActiveOrderForTable = asyncHandler(async (req, res) => {
  const tableNumber = Number(req.params.tableNumber);

  const order = await Order.findOne({
    tableNumber,
    status: { $in: ACTIVE_STATUSES },
  }).sort({ createdAt: -1 });

  if (!order) {
    throw new ApiError(404, `No active order for table ${req.params.tableNumber}`);
  }

  res.status(200).json(new ApiResponse(order));
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  res.status(200).json(new ApiResponse(order));
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'accepted', 'preparing', 'ready', 'delivered', 'cancelled'];

  if (!status || !validStatuses.includes(status)) {
    throw new ApiError(400, 'A valid status is required');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  order.status = status;
  await order.save();

  if (status === 'delivered' || status === 'cancelled') {
    const stillActive = await Order.exists({
      tableNumber: order.tableNumber,
      status: { $in: ACTIVE_STATUSES },
    });
    if (!stillActive) {
      await Table.findOneAndUpdate({ tableNumber: order.tableNumber }, { status: 'available' });
    }
  }

  const io = req.app.get('io');
  if (io) {
    const payload = { orderId: order._id, status: order.status, tableNumber: order.tableNumber };
    io.to('admin').emit('order:status', payload);
    io.to(`table-${order.tableNumber}`).emit('order:status', payload);

    if (status === 'delivered' || status === 'cancelled') {
      const table = await Table.findOne({ tableNumber: order.tableNumber });
      if (table) io.to('admin').emit('table:update', table);
    }
  }

  res.status(200).json(new ApiResponse(order, 'Order status updated successfully'));
});

const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  res.status(200).json(new ApiResponse(order, 'Order deleted successfully'));
});

module.exports = {
  createOrder,
  getOrders,
  getActiveOrderForTable,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
