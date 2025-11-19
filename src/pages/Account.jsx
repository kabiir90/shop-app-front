import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Package, Settings } from 'lucide-react';
import { useGetUserQuery, useUpdateUserMutation } from '../store/api/authApi';
import { useSelector } from 'react-redux';
import Input from '../components/shared/Input';
import Button from '../components/shared/Button';
import Alert from '../components/shared/Alert';
import Spinner from '../components/shared/Spinner';
import { Link } from 'react-router-dom';

const Account = () => {
  const { user } = useSelector((state) => state.auth);
  const { data: userData, isLoading } = useGetUserQuery(user?._id, { skip: !user?._id });
  const [updateUser, { isLoading: updating }] = useUpdateUserMutation();
  const [alert, setAlert] = useState(null);
  const [formData, setFormData] = useState({
    first_name: userData?.first_name || '',
    last_name: userData?.last_name || '',
    email: userData?.email || '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUser({ id: user._id, ...formData }).unwrap();
      setAlert({ type: 'success', message: 'Profile updated successfully!' });
      setTimeout(() => setAlert(null), 3000);
    } catch (error) {
      setAlert({ type: 'error', message: error?.data?.message || 'Failed to update profile' });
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

  return (
    <div className="min-h-screen py-8 bg-background dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">My Account</h1>
        </motion.div>

        {alert && (
          <div className="mb-6">
            <Alert type={alert.type} message={alert.message} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 space-y-3 sm:space-y-4 transition-colors duration-200"
            >
              <Link
                to="/account"
                className="flex items-center gap-3 p-3 bg-primary dark:bg-blue-600 text-white rounded-xl text-sm sm:text-base"
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-semibold">Profile</span>
              </Link>
              <Link
                to="/orders"
                className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors text-sm sm:text-base"
              >
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-semibold">My Orders</span>
              </Link>
            </motion.div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 transition-colors duration-200"
            >
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-primary dark:text-blue-400" />
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">Profile Settings</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="First Name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Last Name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                <div className="pt-4">
                  <Button type="submit" disabled={updating}>
                    {updating ? (
                      <span className="flex items-center justify-center gap-2">
                        <Spinner size="sm" />
                        Updating...
                      </span>
                    ) : (
                      'Update Profile'
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;

