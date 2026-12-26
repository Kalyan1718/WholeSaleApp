import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../modules/cart/context/CartContext';
import { useAuth } from '../modules/auth/context/AuthContext';
import { api } from '../services/api';
import AddressSelector from '../modules/checkout/components/AddressSelector';
import PaymentOptions from '../modules/checkout/components/PaymentOptions';
import OrderReceiptModal from '../modules/checkout/components/OrderReceiptModal';
import { ArrowLeft, ShieldCheck, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    subtotal, 
    totalMrp,
    wholesaleTierSavings, 
    totalRetailSavings,
    deliveryFee, 
    grandTotal, 
    clearCart,
    totalItemsCount,
    setIsCartOpen 
  } = useCart();
  const { currentUser } = useAuth();

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('credit');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [orderError, setOrderError] = useState('');

  if (cartItems.length === 0 && !confirmedOrder) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-white rounded-3xl my-8 border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">Your Cart is Empty</h2>
        <p className="text-xs text-slate-500 mt-1">Please add wholesale products to checkout.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-700 transition-colors"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setOrderError('Please add and select a delivery address before placing your order.');
      return;
    }

    setIsPlacingOrder(true);
    setOrderError('');

    try {
      const orderPayload = {
        customerId: currentUser?.id,
        warehouseId: 1,
        paymentMethod: selectedPaymentMethod,
        items: cartItems.map(item => ({
          productVariantId: item.variantId || item.id,
          quantity: item.qty,
          unitPrice: item.activeUnitPrice,
          totalPrice: item.activeUnitPrice * item.qty
        }))
      };

      const placed = await api.createOrder(orderPayload);
      setConfirmedOrder({
        ...placed,
        customerName: currentUser?.name || placed.customerName,
        paymentStatus: selectedPaymentMethod === 'credit' 
          ? 'Credit (15 Days Net)' 
          : selectedPaymentMethod === 'upi' 
          ? 'UPI Paid' 
          : selectedPaymentMethod === 'cod'
          ? 'Cash on Unloading'
          : 'Bank RTGS'
      });
      clearCart();
    } catch (err) {
      setOrderError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 pb-24 space-y-4">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate('/');
            }
            setIsCartOpen(true);
          }}
          className="p-1 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Checkout
          </h1>
          <p className="text-xs text-slate-500">
            Confirm delivery destination and payment terms
          </p>
        </div>
      </div>

      {orderError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{orderError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Columns: Steps */}
        <div className="lg:col-span-2 space-y-4">
          {/* Step 1: Delivery Address */}
          <AddressSelector
            selectedAddressId={selectedAddressId}
            onSelectAddress={(addrId) => {
              setSelectedAddressId(addrId);
              if (addrId) setOrderError('');
            }}
            hasError={!selectedAddressId && Boolean(orderError)}
          />

          {/* Step 2: Payment Method */}
          <PaymentOptions
            selectedMethod={selectedPaymentMethod}
            onSelectMethod={setSelectedPaymentMethod}
          />
        </div>

        {/* Right 1 Column: Order Summary & Place Button */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs sticky top-20">
            <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
              Order Summary
            </h3>

            {/* Savings Callout */}
            {wholesaleTierSavings > 0 && (
              <div className="my-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-bold text-emerald-800">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Tier Discount Savings: ₹{wholesaleTierSavings.toFixed(2)}</span>
              </div>
            )}

            {/* Items count */}
            <div className="py-2 space-y-1.5 text-xs text-slate-600 border-b border-slate-100">
              <div className="flex justify-between">
                <span>Total Sacks / Units:</span>
                <span className="font-bold text-slate-900">{totalItemsCount} units</span>
              </div>
              {totalMrp > subtotal && (
                <div className="flex justify-between text-slate-500">
                  <span>Total MRP:</span>
                  <span className="line-through">₹{totalMrp.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Wholesale Subtotal:</span>
                <span className="font-bold text-slate-900">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges:</span>
                <span className={`font-bold ${deliveryFee === 0 ? 'text-emerald-700' : 'text-slate-900'}`}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {totalRetailSavings > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50/80 p-1.5 rounded-lg border border-emerald-100">
                  <span>Saved:</span>
                  <span>- ₹{totalRetailSavings.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="py-3 flex justify-between items-baseline">
              <span className="text-xs font-bold text-slate-700">Total Payable:</span>
              <span className="text-xl font-black text-slate-900">
                ₹{grandTotal.toFixed(2)}
              </span>
            </div>

            {!selectedAddressId && (
              <div className="mb-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                <span>Please select or add a delivery address to place your order.</span>
              </div>
            )}

            {/* Place Order CTA */}
            <button
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder || !selectedAddressId}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-sm shadow-md shadow-emerald-700/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isPlacingOrder ? 'Processing Invoice...' : 'Place Order'}</span>
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Immediate dispatch notice & transporter LR generated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Confirmation Receipt Modal */}
      {confirmedOrder && (
        <OrderReceiptModal
          orderData={confirmedOrder}
          onClose={() => {
            setConfirmedOrder(null);
            navigate('/orders');
          }}
        />
      )}
    </div>
  );
}
