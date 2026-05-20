const Transaction = require('../models/Transaction');

exports.getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalStats, monthlyStats, recentTransactions] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId: req.user._id } },
        {
          $group: {
            _id: null,
            totalIncome: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
            totalExpenses: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startOfMonth } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.find({ userId: req.user._id }).sort({ date: -1 }).limit(5).lean(),
    ]);

    const totalIncome = totalStats[0]?.totalIncome || 0;
    const totalExpenses = totalStats[0]?.totalExpenses || 0;
    const monthlyIncome = monthlyStats.find(s => s._id === 'income')?.total || 0;
    const monthlyExpenses = monthlyStats.find(s => s._id === 'expense')?.total || 0;

    res.json({
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
      monthlyIncome,
      monthlyExpenses,
      transactionCount: totalStats[0]?.count || 0,
      recentTransactions,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMonthlyData = async (req, res, next) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const data = await Transaction.aggregate([
      {
        $match: { userId: req.user._id, date: { $gte: sixMonthsAgo } },
      },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      const income = data.find(
        item => item._id.year === d.getFullYear() && item._id.month === d.getMonth() + 1 && item._id.type === 'income'
      )?.total || 0;
      const expense = data.find(
        item => item._id.year === d.getFullYear() && item._id.month === d.getMonth() + 1 && item._id.type === 'expense'
      )?.total || 0;
      months.push({ month: label, income, expense });
    }

    res.json(months);
  } catch (error) {
    next(error);
  }
};

exports.getCategoryData = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const data = await Transaction.aggregate([
      {
        $match: { userId: req.user._id, type: 'expense', date: { $gte: startOfMonth } },
      },
      {
        $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } },
      },
      { $sort: { total: -1 } },
    ]);

    const totalExpenses = data.reduce((sum, d) => sum + d.total, 0);

    res.json(
      data.map(d => ({
        name: d._id,
        value: d.total,
        percentage: totalExpenses > 0 ? ((d.total / totalExpenses) * 100).toFixed(1) : 0,
        count: d.count,
      }))
    );
  } catch (error) {
    next(error);
  }
};

exports.getAiInsights = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [thisMonth, lastMonth, topCategory] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId: req.user._id, type: 'expense', date: { $gte: startOfMonth } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { userId: req.user._id, type: 'expense', date: { $gte: startOfLastMonth, $lt: startOfMonth } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { userId: req.user._id, type: 'expense', date: { $gte: startOfMonth } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 1 },
      ]),
    ]);

    const thisTotal = thisMonth.reduce((s, d) => s + d.total, 0);
    const lastTotal = lastMonth.reduce((s, d) => s + d.total, 0);
    const insights = [];

    if (lastTotal > 0) {
      const diff = ((thisTotal - lastTotal) / lastTotal) * 100;
      if (diff > 0) {
        insights.push(`Your spending increased by ${diff.toFixed(0)}% compared to last month.`);
      } else if (diff < 0) {
        insights.push(`Great job! Your spending decreased by ${Math.abs(diff).toFixed(0)}% compared to last month.`);
      } else {
        insights.push('Your spending is consistent with last month.');
      }
    }

    for (const cat of thisMonth) {
      const last = lastMonth.find(c => c._id === cat._id);
      if (last && last.total > 0) {
        const change = ((cat.total - last.total) / last.total) * 100;
        if (change > 20) {
          insights.push(`You spent ${change.toFixed(0)}% more on ${cat._id} this month.`);
        }
      }
    }

    if (topCategory.length > 0) {
      insights.push(`Your highest expense category is ${topCategory[0]._id} at ₹${topCategory[0].total.toLocaleString()}.`);
    }

    const entertainment = thisMonth.find(c => c._id === 'Entertainment');
    if (entertainment && entertainment.total > 2000) {
      insights.push(`Consider reducing entertainment to save ~₹${(entertainment.total * 0.3).toFixed(0)}/month.`);
    }

    if (insights.length === 0) {
      insights.push('Add some expenses to get personalized spending insights!');
    }

    res.json(insights);
  } catch (error) {
    next(error);
  }
};
