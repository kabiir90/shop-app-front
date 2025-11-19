import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGetCartQuery } from '../store/api/cartApi';
import { useGetAddressesQuery, useCreateAddressMutation } from '../store/api/addressesApi';
import { useCreateOrderMutation } from '../store/api/ordersApi';
import { useSelector } from 'react-redux';
import Input from '../components/shared/Input';
import Button from '../components/shared/Button';
import Alert from '../components/shared/Alert';
import Spinner from '../components/shared/Spinner';
import Modal from '../components/shared/Modal';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { data: cart, isLoading: cartLoading } = useGetCartQuery();
  const { data: addresses, isLoading: addressesLoading } = useGetAddressesQuery();
  const [createAddress] = useCreateAddressMutation();
  const [createOrder, { isLoading: creatingOrder }] = useCreateOrderMutation();

  const [shippingAddress, setShippingAddress] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip_code: '',
    country: '',
  });
  const [alert, setAlert] = useState(null);

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    try {
      const result = await createAddress(newAddress).unwrap();
      setShowAddressModal(false);
      setNewAddress({ street: '', city: '', state: '', zip_code: '', country: '' });
      setAlert({ type: 'success', message: 'Address added successfully' });
      setTimeout(() => setAlert(null), 2000);
    } catch (error) {
      setAlert({ type: 'error', message: error?.data?.message || 'Failed to create address' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!shippingAddress || !billingAddress) {
      setAlert({ type: 'error', message: 'Please select shipping and billing addresses' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    try {
      const result = await createOrder({
        shipping_address_id: shippingAddress,
        billing_address_id: billingAddress,
      }).unwrap();
      setAlert({ type: 'success', message: 'Order placed successfully!' });
      setTimeout(() => {
        navigate(`/orders/${result._id}`);
      }, 1500);
    } catch (error) {
      setAlert({ type: 'error', message: error?.data?.message || 'Failed to place order' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  if (cartLoading || addressesLoading) {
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

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">Your cart is empty</p>
          <Button onClick={() => navigate('/cart')}>Go to Cart</Button>
        </div>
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
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">Checkout</h1>
        </motion.div>

        {alert && (
          <div className="mb-6">
            <Alert type={alert.type} message={alert.message} />
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Address */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">Shipping Address</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddressModal(true)}
                    className="w-full sm:w-auto"
                  >
                    Add New
                  </Button>
                </div>
                <select
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-primary dark:focus:border-blue-500 focus:outline-none"
                  required
                >
                  <option value="">Select shipping address</option>
                  {addresses?.map((address) => (
                    <option key={address._id} value={address._id}>
                      {address.street}, {address.city}, {address.state} {address.zip_code}
                    </option>
                  ))}
                </select>
              </motion.div>

              {/* Billing Address */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">Billing Address</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddressModal(true)}
                    className="w-full sm:w-auto"
                  >
                    Add New
                  </Button>
                </div>
                <select
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-primary dark:focus:border-blue-500 focus:outline-none"
                  required
                >
                  <option value="">Select billing address</option>
                  {addresses?.map((address) => (
                    <option key={address._id} value={address._id}>
                      {address.street}, {address.city}, {address.state} {address.zip_code}
                    </option>
                  ))}
                </select>
              </motion.div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-24 transition-colors duration-200"
              >
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6">
                  {items.map((item) => {
                    const product = item.product_id || item.product;
                    return (
                      <div key={item._id} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {product?.name} x{item.quantity}
                        </span>
                        <span className="text-gray-900 dark:text-gray-100">${(item.quantity * (product?.price || 0)).toFixed(2)}</span>
                      </div>
                    );
                  })}
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="flex justify-between text-xl font-bold">
                      <span className="text-gray-900 dark:text-gray-100">Total</span>
                      <span className="text-primary dark:text-blue-400">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={creatingOrder}>
                  {creatingOrder ? (
                    <span className="flex items-center justify-center gap-2">
                      <Spinner size="sm" />
                      Placing Order...
                    </span>
                  ) : (
                    'Place Order'
                  )}
                </Button>
              </motion.div>
            </div>
          </div>
        </form>
      </div>

      {/* Add Address Modal */}
      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title="Add New Address"
      >
        <form onSubmit={handleCreateAddress} className="space-y-4">
          <Input
            label="Street"
            value={newAddress.street}
            onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="City"
              value={newAddress.city}
              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              required
            />
            <Input
              label="State"
              value={newAddress.state}
              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Zip Code"
              value={newAddress.zip_code}
              onChange={(e) => setNewAddress({ ...newAddress, zip_code: e.target.value })}
              required
            />
            <Input
              label="Country"
              value={newAddress.country}
              onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
              required
            />
          </div>
          <div className="flex gap-4">
            <Button type="submit" className="flex-1">Add Address</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddressModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Checkout;

