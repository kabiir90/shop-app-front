import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users, DollarSign, TrendingUp } from 'lucide-react';
import { useGetOrdersQuery } from '../../store/api/ordersApi';
import { useGetProductsQuery } from '../../store/api/productsApi';
import Spinner from '../../components/shared/Spinner';

const AdminDashboard = () => {
  const { data: ordersResponse, isLoading: ordersLoading } = useGetOrdersQuery();
  const { data: productsResponse, isLoading: productsLoading } = useGetProductsQuery();
  const orders = ordersResponse?.data || ordersResponse || [];
  const products = productsResponse?.data || productsResponse || [];

  if (ordersLoading || productsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  const totalRevenue = Array.isArray(orders) ? orders.reduce((sum, order) => sum + (order.total_amount || 0), 0) : 0;
  const totalOrders = Array.isArray(orders) ? orders.length : 0;
  const totalProducts = Array.isArray(products) ? products.length : 0;
  const pendingOrders = Array.isArray(orders) ? orders.filter((o) => o.status === 'PENDING').length : 0;

  const stats = [
    {
      title: 'Total Revenue',
      value: `$${totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-green-500',
      change: '+12.5%',
    },
    {
      title: 'Total Orders',
      value: totalOrders,
      icon: ShoppingCart,
      color: 'bg-blue-500',
      change: '+8.2%',
    },
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'bg-purple-500',
      change: '+5.1%',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders,
      icon: TrendingUp,
      color: 'bg-yellow-500',
      change: '-2.3%',
    },
  ];

  const recentOrders = Array.isArray(orders) ? orders.slice(0, 5) : [];

  return (
    <div className="min-h-screen py-8 bg-background dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Overview of your e-commerce store</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 ${stat.color} rounded-xl`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-green-600 dark:text-green-400 font-semibold">{stat.change}</span>
              </div>
              <h3 className="text-gray-600 dark:text-gray-400 text-sm mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
        >
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Recent Orders</h2>
          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-semibold">Order ID</th>
                    <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-semibold">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-semibold">Amount</th>
                    <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-3 px-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                        #{order._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                        {order.user_id?.first_name || order.user?.first_name} {order.user_id?.last_name || order.user?.last_name}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                        ${order.total_amount?.toFixed(2) || '0.00'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                            order.status === 'DELIVERED'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                              : order.status === 'PENDING'
                              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">No orders yet</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;

