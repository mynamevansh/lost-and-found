const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

const getAllItems = async (req, res) => {
  try {
    const lostItems = await LostItem.find({}).sort({ createdAt: -1 });
    const foundItems = await FoundItem.find({}).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: {
        lostItems: {
          count: lostItems.length,
          items: lostItems
        },
        foundItems: {
          count: foundItems.length,
          items: foundItems
        }
      }
    });
  } catch (error) {
    console.error('Get all items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch items',
      error: error.message
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin' && user._id.toString() !== req.admin._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete other admin users'
      });
    }

    await User.findByIdAndDelete(id);
    await LostItem.deleteMany({ userEmail: user.email });
    await FoundItem.deleteMany({ userEmail: user.email });

    res.status(200).json({
      success: true,
      message: 'User and associated items deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

const deleteItem = async (req, res) => {
  try {
    const { type, id } = req.params;

    let item;
    if (type === 'lost') {
      item = await LostItem.findByIdAndDelete(id);
    } else if (type === 'found') {
      item = await FoundItem.findByIdAndDelete(id);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid item type. Must be "lost" or "found"'
      });
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} item deleted successfully`
    });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete item',
      error: error.message
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalRegularUsers = await User.countDocuments({ role: 'user' });
    
    const totalLostItems = await LostItem.countDocuments();
    const totalFoundItems = await FoundItem.countDocuments();

    const recentUsers = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentLostItems = await LostItem.find({})
      .sort({ createdAt: -1 })
      .limit(5);

    const recentFoundItems = await FoundItem.find({})
      .sort({ createdAt: -1 })
      .limit(5);

    const now = new Date();
    const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));

    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    const lostItemsThisMonth = await LostItem.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    const foundItemsThisMonth = await FoundItem.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          admins: totalAdmins,
          regular: totalRegularUsers,
          newThisMonth: newUsersThisMonth,
          recent: recentUsers
        },
        items: {
          lost: {
            total: totalLostItems,
            thisMonth: lostItemsThisMonth,
            recent: recentLostItems
          },
          found: {
            total: totalFoundItems,
            thisMonth: foundItemsThisMonth,
            recent: recentFoundItems
          },
          totalItems: totalLostItems + totalFoundItems
        }
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};

module.exports = {
  getAllUsers,
  getAllItems,
  deleteUser,
  deleteItem,
  getDashboardStats
};
