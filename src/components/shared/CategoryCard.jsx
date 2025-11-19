import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CategoryCard = ({ category }) => {
  return (
    <Link to={`/products?category=${category._id}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{category.name}</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">{category.description || 'Explore products'}</p>
          </div>
          <motion.div
            whileHover={{ x: 5 }}
            className="p-3 bg-primary/10 dark:bg-blue-500/20 rounded-xl"
          >
            <ArrowRight className="w-6 h-6 text-primary dark:text-blue-400" />
          </motion.div>
        </div>
      </motion.div>
    </Link>
  );
};

export default CategoryCard;

