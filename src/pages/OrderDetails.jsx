import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, MapPin, CreditCard } from 'lucide-react';
import { useGetOrderQuery } from '../store/api/ordersApi';
import Spinner from '../components/shared/Spinner';
import Button from '../components/shared/Button';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: orderResponse, isLoading } = useGetOrderQuery(id);
  const orderData = orderResponse?.data || orderResponse;
  const order = orderData?.order || orderData;
  const orderItems = orderData?.items || order?.items || [];

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PROCESSING: 'bg-blue-100 text-blue-800',
      SHIPPED: 'bg-purple-100 text-purple-800',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">Order not found</p>
          <Button onClick={() => navigate('/orders')}>Back to Orders</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-background dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-blue-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
                <Package className="w-6 h-6 text-primary dark:text-blue-400" />
                Order Items
              </h2>
              <div className="space-y-4">
                {orderItems.map((item) => {
                  const product = item.product_id || item.product;
                  return (
                    <div key={item._id} className="flex gap-4 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0">
                      <img
                        src={product?.image_url || 'https://via.placeholder.com/100'}
                        alt={product?.name}
                        className="w-20 h-20 object-cover rounded-xl"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">{product?.name}</h3>
                        <p className="text-gray-600 dark:text-gray-400">Quantity: {item.quantity}</p>
                        <p className="text-primary dark:text-blue-400 font-semibold">
                          ${(item.quantity * (product?.price || 0)).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Shipping Address */}
            {(order.shipping_address_id || order.shipping_address) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
              >
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-primary dark:text-blue-400" />
                  Shipping Address
                </h2>
                <div className="text-gray-600 dark:text-gray-400">
                  {(() => {
                    const address = order.shipping_address_id || order.shipping_address;
                    return (
                      <>
                        <p>{address?.street}</p>
                        <p>
                          {address?.city}, {address?.state} {address?.zip_code}
                        </p>
                        <p>{address?.country}</p>
                      </>
                    );
                  })()}
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-24 transition-colors duration-200"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Order Summary</h2>
              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">Order ID</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">#{order?._id?.slice(-8).toUpperCase() || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">Status</p>
                  <span
                    className={`inline-block px-4 py-2 rounded-xl font-semibold text-sm ${getStatusColor(order?.status)}`}
                  >
                    {order?.status || 'N/A'}
                  </span>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">Order Date</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {order?.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex justify-between text-xl font-bold">
                    <span className="text-gray-900 dark:text-gray-100">Total</span>
                    <span className="text-primary dark:text-blue-400">${order?.total_amount?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;

