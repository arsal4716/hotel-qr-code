const asyncHandler = require('../middleware/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const Order = require('../models/Order');
const Table = require('../models/Table');

const REVENUE_STATUSES = ['accepted', 'preparing', 'ready', 'delivered'];

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getSummary = asyncHandler(async (req, res) => {
  const todayStart = startOfDay(new Date());

  const [totalOrders, activeTables, revenueAgg, todayAgg, popularItemsAgg] = await Promise.all([
    Order.countDocuments(),
    Table.countDocuments({ status: 'occupied' }),
    Order.aggregate([
      { $match: { status: { $in: REVENUE_STATUSES } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' } } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: todayStart } } },
      {
        $group: {
          _id: null,
          ordersToday: { $sum: 1 },
          revenueToday: {
            $sum: {
              $cond: [{ $in: ['$status', REVENUE_STATUSES] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]),
    Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          count: { $sum: '$items.quantity' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
  ]);

  const summary = {
    totalOrders,
    revenue: revenueAgg[0]?.revenue || 0,
    activeTables,
    ordersToday: todayAgg[0]?.ordersToday || 0,
    revenueToday: todayAgg[0]?.revenueToday || 0,
    popularItems: popularItemsAgg,
  };

  res.status(200).json(new ApiResponse(summary));
});

const getAnalytics = asyncHandler(async (req, res) => {
  const days = 7;
  const rangeStart = startOfDay(new Date());
  rangeStart.setDate(rangeStart.getDate() - (days - 1));

  const [dailyAgg, statusAgg] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: rangeStart } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orders: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [{ $in: ['$status', REVENUE_STATUSES] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]),
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]),
  ]);

  const dailyMap = new Map(dailyAgg.map((d) => [d._id, d]));
  const last7Days = [];
  for (let i = 0; i < days; i += 1) {
    const date = new Date(rangeStart);
    date.setDate(date.getDate() + i);
    const key = date.toISOString().slice(0, 10);
    const entry = dailyMap.get(key);
    last7Days.push({
      date: key,
      orders: entry ? entry.orders : 0,
      revenue: entry ? entry.revenue : 0,
    });
  }

  res.status(200).json(new ApiResponse({ last7Days, statusBreakdown: statusAgg }));
});

module.exports = { getSummary, getAnalytics };
