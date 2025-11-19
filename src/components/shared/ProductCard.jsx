import { motion } from 'framer-motion';
import { ShoppingCart, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAddToCartMutation } from '../../store/api/cartApi';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import Alert from './Alert';
import { useToast } from '../../context/ToastContext';

const ProductCard = ({ product }) => {
  const [addToCart, { isLoading }] = useAddToCartMutation();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [alert, setAlert] = useState(null);
  const { showToast } = useToast();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to add items to cart', 'warning');
      setAlert({ type: 'warning', message: 'Please login to add items to cart' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    try {
      await addToCart({
        product_id: product._id,
        quantity: 1,
      }).unwrap();
      
      // Show global toast notification
      showToast(`${product.name} added to cart!`, 'success', 3000);
      
      // Also show local alert for immediate feedback
      setAlert({ type: 'success', message: 'Added to cart!' });
      setTimeout(() => setAlert(null), 2000);
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to add to cart';
      showToast(errorMessage, 'error');
      setAlert({ type: 'error', message: errorMessage });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
    >
      <Link to={`/products/${product._id}`}>
        <div className="relative aspect-square bg-gray-100 dark:bg-gray-700 overflow-hidden">
          <img
            src={product.image_url || 'https://via.placeholder.com/400'}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
          />
          <motion.div
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            className="absolute inset-0 bg-black/20 flex items-center justify-center"
          >
            <Eye className="w-8 h-8 text-white" />
          </motion.div>
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-primary dark:hover:text-blue-400 transition-colors line-clamp-2 text-gray-900 dark:text-gray-100">
            {product.name}
          </h3>
        </Link>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary dark:text-blue-400">${product.price}</span>
          <motion.button
            onClick={handleAddToCart}
            disabled={isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 bg-primary text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <ShoppingCart className="w-5 h-5" />
          </motion.button>
        </div>
        {product.stock_quantity === 0 && (
          <p className="text-red-600 text-sm mt-2">Out of stock</p>
        )}
      </div>
      {alert && (
        <div className="px-4 pb-4">
          <Alert type={alert.type} message={alert.message} />
        </div>
      )}
    </motion.div>
  );
};

export default ProductCard;

