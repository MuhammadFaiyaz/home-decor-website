import { STALE_DAYS, TOP_LIMIT } from "../config/reports.js";
import orderModel from "../models/order.model.js";
import catchAsync from "../utils/catchAsync.js";
import { addDays, dhakaRange } from "../utils/dates.js";

const DAY = 24 * 60 * 60 * 1000;

// Sales = delivered orders, counted on the day they were delivered.
// Revenue is the product price only: the courier charge is not the shop's income.
const delivered = (from, to) => ({
  $match: { status: "delivered", deliveredAt: { $gte: from, $lt: to } },
});

// GET /reports/overview?range=today|7d|month|last_month  (admin)
export const dashboardOverviewController = catchAsync(async (req, res) => {
  const r = dhakaRange(req.validated.query.range);
  const today = dhakaRange("today");
  const staleBefore = new Date(Date.now() - STALE_DAYS * DAY);
  const openStatuses = { $in: ["pending", "confirmed"] };

  const [[facet], [previous], openRows, stale, newToday] = await Promise.all([
    orderModel.aggregate([
      delivered(r.from, r.to),
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                orders: { $sum: 1 },
                revenue: { $sum: "$subtotal" },
                courier: { $sum: "$courierFee" },
              },
            },
          ],
          units: [
            { $unwind: "$items" },
            { $group: { _id: null, units: { $sum: "$items.qty" } } },
          ],
          daily: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: {
                      format: "%Y-%m-%d",
                      date: "$deliveredAt",
                      timezone: "+06:00",
                    },
                    revenue: { $sum: "$subtotal" },
                    orders: { $sum: 1 },
                  },
                },
              },
            },
          ],
          products: [
            { $unwind: "$items" },
            {
              $group: {
                _id: "$items.product",
                name: { $first: "$items.name" },
                image: { $first: "$items.image" },
                qty: { $sum: "$items.qty" },
                revenue: {
                  $sum: { $multiply: ["$items.price", "$items.qty"] },
                },
              },
            },
            { $sort: { qty: -1, revenue: -1, _id: 1 } },
            { $limit: TOP_LIMIT },
          ],
        },
      },
    ]),

    // The period before, for the percentage change
    orderModel.aggregate([
      delivered(r.prevFrom, r.prevTo),
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: "$subtotal" },
        },
      },
    ]),

    // Cash still to be collected on orders that are not delivered yet
    orderModel.aggregate([
      { $match: { status: openStatuses } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          total: { $sum: "$total" },
        },
      },
    ]),
    orderModel.countDocuments({
      status: openStatuses,
      createdAt: { $lt: staleBefore },
    }),
    orderModel.countDocuments({
      createdAt: { $gte: today.from, $lt: today.to },
    }),
  ]);

  const sum = facet.summary[0] ?? { orders: 0, revenue: 0, courier: 0 };
  const byDay = new Map(facet.daily.map((d) => [d._id, d]));

  // A bar for every day, also the days with no sales
  const daily = [];
  for (let d = r.fromYmd; d < r.toYmd; d = addDays(d, 1)) {
    const row = byDay.get(d);
    daily.push({
      date: d,
      revenue: row?.revenue ?? 0,
      orders: row?.orders ?? 0,
    });
  }

  const open = {
    pending: { count: 0, total: 0 },
    confirmed: { count: 0, total: 0 },
  };
  for (const row of openRows) {
    open[row._id] = { count: row.count, total: row.total };
  }

  res.json({
    success: true,
    data: {
      range: { key: r.key, from: r.fromYmd, to: addDays(r.toYmd, -1) }, // both days included
      sales: {
        orders: sum.orders,
        revenue: sum.revenue,
        courier: sum.courier,
        units: facet.units[0]?.units ?? 0,
        average: sum.orders ? Math.round(sum.revenue / sum.orders) : 0,
      },
      previous: {
        orders: previous?.orders ?? 0,
        revenue: previous?.revenue ?? 0,
      },
      daily,
      topProducts: facet.products.map((p) => ({
        productId: p._id,
        name: p.name,
        image: p.image,
        qty: p.qty,
        revenue: p.revenue,
      })),
      open: { ...open, staleDays: STALE_DAYS, stale },
      newToday,
    },
  });
});
