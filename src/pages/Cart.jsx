import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGetCartQuery, useUpdateCartItemMutation, useRemoveFromCartMutation } from '../store/api/cartApi';
import { useSelector } from 'react-redux';
import Spinner from '../components/shared/Spinner';
import Button from '../components/shared/Button';
import Alert from '../components/shared/Alert';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';

const Cart = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { data: cart, isLoading } = useGetCartQuery(undefined, { 
    skip: !isAuthenticated,
    // RTK Query will automatically refetch when cart is invalidated
  });
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [alert, setAlert] = useState(null);
  const { showToast } = useToast();

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await updateCartItem({ id: itemId, quantity: newQuantity }).unwrap();
      showToast('Cart updated', 'success', 2000);
    } catch (error) {
      const errorMessage = 'Failed to update cart';
      showToast(errorMessage, 'error');
      setAlert({ type: 'error', message: errorMessage });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await removeFromCart(itemId).unwrap();
      showToast('Item removed from cart', 'success', 2000);
    } catch (error) {
      const errorMessage = 'Failed to remove item';
      showToast(errorMessage, 'error');
      setAlert({ type: 'error', message: errorMessage });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">Please login to view your cart</p>
          <Link to="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  const items = cart?.data?.items || cart?.items || [];
  const total = items.reduce((sum, item) => {
    const product = item.product_id || item.product;
    return sum + item.quantity * (product?.price || 0);
  }, 0);

  return (
    <div className="min-h-screen py-8 bg-background dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">Shopping Cart</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">{items.length} item(s) in your cart</p>
        </motion.div>

        {alert && (
          <div className="mb-6">
            <Alert type={alert.type} message={alert.message} />
          </div>
        )}

        {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center transition-colors duration-200"
            >
              <ShoppingBag className="w-24 h-24 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Your cart is empty</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">Start shopping to add items to your cart</p>
            <Link to="/products">
              <Button>Browse Products</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <img
                      src={(item.product_id || item.product)?.image_url || 'https://via.placeholder.com/150'}
                      alt={(item.product_id || item.product)?.name}
                      className="w-full sm:w-24 h-32 sm:h-24 object-cover rounded-xl"
                    />
                    <div className="flex-1">
                      <Link to={`/products/${(item.product_id || item.product)?._id}`}>
                        <h3 className="font-semibold text-base sm:text-lg hover:text-primary dark:hover:text-blue-400 transition-colors mb-1 text-gray-900 dark:text-gray-100">
                          {(item.product_id || item.product)?.name}
                        </h3>
                      </Link>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">${(item.product_id || item.product)?.price} each</p>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-700 dark:text-gray-300"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-semibold w-8 text-center text-gray-900 dark:text-gray-100">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                            disabled={item.quantity >= (item.product_id || item.product)?.stock_quantity}
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 text-gray-700 dark:text-gray-300"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <span className="text-lg sm:text-xl font-bold text-primary dark:text-blue-400">
                            ${(item.quantity * ((item.product_id || item.product)?.price || 0)).toFixed(2)}
                          </span>
                          <button
                            onClick={() => handleRemoveItem(item._id)}
                            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-24 transition-colors duration-200"
              >
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="flex justify-between text-xl font-bold">
                      <span className="text-gray-900 dark:text-gray-100">Total</span>
                      <span className="text-primary dark:text-blue-400">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <Link to="/checkout" className="block">
                  <Button className="w-full">Proceed to Checkout</Button>
                </Link>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;

