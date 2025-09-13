import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { userAPI } from '../../utils/api';

const PlansAvailable = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [purchaseLoading, setPurchaseLoading] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/plans');
      if (response.data.success) {
        setPlans(response.data.plans);
      } else {
        setError('Failed to fetch plans');
      }
    } catch (err) {
      setError('Error fetching plans: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/user/dashboard');
  };

  const handleSelectPlan = (plan) => {
    console.log('Plan selected:', plan);
    setSelectedPlan(plan);
    setCouponCode('');
    setAppliedCoupon(null);
    setCouponError('');
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    try {
      console.log('Validating coupon:', couponCode, 'for plan:', selectedPlan?.id);
      const response = await userAPI.validateCoupon(couponCode, selectedPlan?.id);
      console.log('API Response:', response);
      console.log('Response data:', response.data);
      
      if (response.data.success) {
        setAppliedCoupon(response.data.discount);
        setCouponError('');
        console.log('Coupon applied successfully:', response.data.discount);
      } else {
        console.log('Coupon validation failed:', response.data.error);
        setCouponError(response.data.error);
        setAppliedCoupon(null);
      }
    } catch (err) {
      console.error('Error validating coupon:', err);
      console.error('Error response:', err.response);
      setCouponError(err.response?.data?.error || 'Error validating coupon');
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const calculatePrice = (plan) => {
    if (appliedCoupon && selectedPlan && selectedPlan.id === plan.id) {
      const discountAmount = (plan.monthly_price * appliedCoupon.percentage) / 100;
      return plan.monthly_price - discountAmount;
    }
    return plan.monthly_price;
  };

  const handlePurchasePlan = async (planId) => {
    try {
      setPurchaseLoading(true);
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) {
        alert('Please login to purchase a plan');
        return;
      }

      const response = await userAPI.purchasePlan(
        user.id, 
        planId, 
        appliedCoupon ? appliedCoupon.code : null
      );

      if (response.data.success) {
        const message = appliedCoupon 
          ? `Plan purchased successfully! You saved $${(response.data.original_price - response.data.final_price).toFixed(2)} with coupon ${appliedCoupon.code}`
          : 'Plan purchased successfully!';
        alert(message);
        navigate('/user/my-plan');
      } else {
        alert('Failed to purchase plan: ' + response.data.error);
      }
    } catch (err) {
      alert('Error purchasing plan: ' + (err.response?.data?.error || err.message));
    } finally {
      setPurchaseLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={handleBack}
                className="mr-4 text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                </svg>
              </button>
              <h1 className="text-xl font-semibold text-gray-900">
                Available Plans
              </h1>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Available Plans
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Choose the perfect plan for your needs
            </p>
          </div>

          {error ? (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">{error}</div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => {
                  const finalPrice = calculatePrice(plan);
                  const hasDiscount = appliedCoupon && selectedPlan && selectedPlan.id === plan.id;
                  const discountAmount = hasDiscount ? plan.monthly_price - finalPrice : 0;
                  
                  return (
                    <div key={plan.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                      <div className="p-6">
                        <div className="text-center">
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                          <p className="text-gray-600 mb-4">{plan.description}</p>
                          <div className="mb-4">
                            {hasDiscount ? (
                              <div>
                                <div className="flex items-center justify-center mb-1">
                                  <span className="text-2xl text-gray-400 line-through mr-2">${plan.monthly_price}</span>
                                  <span className="text-4xl font-bold text-green-600">${finalPrice.toFixed(2)}</span>
                                </div>
                                <div className="text-sm text-green-600 font-medium">
                                  Save ${discountAmount.toFixed(2)} with {appliedCoupon.code}
                                </div>
                              </div>
                            ) : (
                              <div>
                                <span className="text-4xl font-bold text-blue-600">${plan.monthly_price}</span>
                                <span className="text-gray-600">/month</span>
                              </div>
                            )}
                          </div>
                          <div className="mb-6">
                            <div className="flex items-center justify-center mb-2">
                              <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                              </svg>
                              <span className="text-gray-700">{plan.monthly_quota_gb}GB Data</span>
                            </div>
                            <div className="flex items-center justify-center">
                              <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                              </svg>
                              <span className="text-gray-700">24/7 Support</span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleSelectPlan(plan)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition duration-200"
                          >
                            Choose Plan
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Coupon Input Section */}
              {selectedPlan && (
                <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Apply Coupon for {selectedPlan.name}
                  </h3>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Enter coupon code (e.g., WELCOME10)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {couponError && (
                        <p className="text-red-600 text-sm mt-1">{couponError}</p>
                      )}
                    </div>
                    <button
                      onClick={handleApplyCoupon}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md font-medium"
                    >
                      Apply
                    </button>
                  </div>
                  
                  {appliedCoupon && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-800 font-medium">
                            Coupon Applied: {appliedCoupon.code}
                          </p>
                          <p className="text-green-600 text-sm">
                            {appliedCoupon.description} - {appliedCoupon.percentage}% off
                          </p>
                        </div>
                        <button
                          onClick={handleRemoveCoupon}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-6 flex gap-4">
                    <button
                      onClick={() => handlePurchasePlan(selectedPlan.id)}
                      disabled={purchaseLoading}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-6 rounded-md transition duration-200"
                    >
                      {purchaseLoading ? 'Processing...' : `Purchase ${selectedPlan.name} - $${calculatePrice(selectedPlan).toFixed(2)}/month`}
                    </button>
                    <button
                      onClick={() => setSelectedPlan(null)}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlansAvailable;
