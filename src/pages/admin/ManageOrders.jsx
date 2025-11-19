import { motion } from 'framer-motion';
import { Package, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGetOrdersQuery, useUpdateOrderStatusMutation } from '../../store/api/ordersApi';
import Button from '../../components/shared/Button';
import Spinner from '../../components/shared/Spinner';
import Alert from '../../components/shared/Alert';
import { useState } from 'react';

const ManageOrders = () => {
  const { data: ordersResponse, isLoading } = useGetOrdersQuery();
  const orders = ordersResponse?.data || ordersResponse || [];
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [alert, setAlert] = useState(null);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus({ id: orderId, status: newStatus }).unwrap();
      setAlert({ type: 'success', message: 'Order status updated successfully!' });
      setTimeout(() => setAlert(null), 3000);
    } catch (error) {
      setAlert({ type: 'error', message: error?.data?.message || 'Failed to update order status' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
      PROCESSING: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
      SHIPPED: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300',
      DELIVERED: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
      CANCELLED: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    };
    return colors[status] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
  };

  const statusOptions = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-background dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">Manage Orders</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">{orders?.length || 0} order(s)</p>
        </motion.div>

        {alert && (
          <div className="mb-6">
            <Alert type={alert.type} message={alert.message} />
          </div>
        )}

        {orders && orders.length > 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-colors duration-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Order ID</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Customer</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Items</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Amount</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Status</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Date</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-400 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order, index) => (
                    <motion.tr
                      key={order._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                    >
                      <td className="py-4 px-6">
                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-600 dark:text-gray-400">
                        {order.user_id?.first_name || order.user?.first_name} {order.user_id?.last_name || order.user?.last_name}
                      </td>
                      <td className="py-4 px-6 text-gray-600 dark:text-gray-400">
                        {order.items?.length || 0} item(s)
                      </td>
                      <td className="py-4 px-6 font-semibold text-gray-900 dark:text-gray-100">
                        ${order.total_amount?.toFixed(2) || '0.00'}
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className={`px-3 py-1 rounded-lg text-sm font-semibold border-0 ${getStatusColor(order.status)} focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-blue-500`}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 px-6 text-gray-600 dark:text-gray-400 text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <Link to={`/orders/${order._id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </Link>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center transition-colors duration-200"
          >
            <Package className="w-24 h-24 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No orders yet</h2>
            <p className="text-gray-600 dark:text-gray-400">Orders will appear here when customers place them</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ManageOrders;

