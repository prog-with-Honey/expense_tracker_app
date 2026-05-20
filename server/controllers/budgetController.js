const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

exports.setBudget = async (req, res, next) => {
  try {
    const { category, monthlyLimit } = req.body;

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category },
      { monthlyLimit },
      { upsert: true, new: true, runValidators: true }
    );

    res.json(budget);
  } catch (error) {
    next(error);
  }
};

exports.getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const budgets = await Budget.find({ userId: req.user._id }).lean();

    const spending = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'expense',
          date: { $gte: startOfMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]);

    const result = budgets.map(budget => {
      const spent = spending.find(s => s._id === budget.category)?.spent || 0;
      return {
        ...budget,
        spent,
        remaining: budget.monthlyLimit - spent,
        percentage: Math.min((spent / budget.monthlyLimit) * 100, 100),
      };
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    next(error);
  }
};
