import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Minus, Plus, ArrowLeft } from 'lucide-react';
import { useGetProductQuery } from '../store/api/productsApi';
import { useAddToCartMutation } from '../store/api/cartApi';
import { useSelector } from 'react-redux';
import Spinner from '../components/shared/Spinner';
import Alert from '../components/shared/Alert';
import Button from '../components/shared/Button';
import { useToast } from '../context/ToastContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [quantity, setQuantity] = useState(1);
  const [alert, setAlert] = useState(null);
  const { showToast } = useToast();

  const { data: productResponse, isLoading } = useGetProductQuery(id);
  const product = productResponse?.data || productResponse;
  const [addToCart, { isLoading: addingToCart }] = useAddToCartMutation();

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showToast('Please login to add items to cart', 'warning');
      setAlert({ type: 'warning', message: 'Please login to add items to cart' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    try {
      await addToCart({
        product_id: product._id,
        quantity,
      }).unwrap();
      
      // Show global toast notification
      showToast(`${quantity} x ${product.name} added to cart!`, 'success', 3000);
      
      setAlert({ type: 'success', message: 'Added to cart!' });
      setTimeout(() => setAlert(null), 2000);
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to add to cart';
      showToast(errorMessage, 'error');
      setAlert({ type: 'error', message: errorMessage });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">Product not found</p>
          <Button onClick={() => navigate('/products')}>Back to Products</Button>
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

        {alert && (
          <div className="mb-6">
            <Alert type={alert.type} message={alert.message} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-colors duration-200"
          >
            <img
              src={product.image_url || 'https://via.placeholder.com/600'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">{product.name}</h1>
              <p className="text-2xl sm:text-3xl font-bold text-primary dark:text-blue-400 mb-4 sm:mb-6">${product.price}</p>
              <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg leading-relaxed">{product.description}</p>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                <span className="text-gray-700 dark:text-gray-300 font-semibold text-sm sm:text-base">Quantity:</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 sm:p-2.5 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-700 dark:text-gray-300"
                  >
                    <Minus className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <span className="text-lg sm:text-xl font-semibold w-12 text-center text-gray-900 dark:text-gray-100">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    disabled={quantity >= product.stock_quantity}
                    className="p-2 sm:p-2.5 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 text-gray-700 dark:text-gray-300"
                  >
                    <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
                <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                  {product.stock_quantity} available
                </span>
              </div>

              {product.stock_quantity === 0 ? (
                <Button disabled className="w-full">
                  Out of Stock
                </Button>
              ) : (
                <Button
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="w-full flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {addingToCart ? 'Adding...' : 'Add to Cart'}
                </Button>
              )}
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 transition-colors duration-200">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Product Information</h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                <li><strong className="text-gray-900 dark:text-gray-200">Category:</strong> {product.category?.name || 'N/A'}</li>
                <li><strong className="text-gray-900 dark:text-gray-200">Stock:</strong> {product.stock_quantity} units</li>
                <li><strong className="text-gray-900 dark:text-gray-200">SKU:</strong> {product._id}</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

