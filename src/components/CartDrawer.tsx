import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Minus, Plus, Trash2, CheckCircle2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { CartItem, FinishId, OrderReceipt } from '../types/store';
import { soundEngine } from '../utils/soundEngine';
import { ProductIllustration } from './ProductIllustration';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  defaultName?: string;
  defaultEmail?: string;
  onOrderPlaced?: (receipt: OrderReceipt) => void;
  onClose: () => void;
  onUpdateQuantity: (productId: string, finishId: FinishId, delta: number) => void;
  onRemoveItem: (productId: string, finishId: FinishId) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING = 12;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  defaultName = '',
  defaultEmail = '',
  onOrderPlaced,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [customerName, setCustomerName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const wasOpenRef = useRef(false);

  // Sync account defaults on sign-out/user-change and pre-fill empty fields only when opening
  useEffect(() => {
    if (!defaultName && !defaultEmail) {
      setCustomerName('');
      setEmail('');
      setStep('cart');
      setReceipt(null);
    }
  }, [defaultName, defaultEmail]);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setCustomerName((prev) => prev || defaultName);
      setEmail((prev) => prev || defaultEmail);
    } else if (!isOpen && wasOpenRef.current) {
      setErrorMsg('');
      if (step === 'receipt') {
        setStep('cart');
        setReceipt(null);
      } else if (step === 'checkout' && items.length === 0) {
        setStep('cart');
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, defaultName, defaultEmail, step, items.length]);

  useEffect(() => {
    if (items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [items.length, step]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shipping = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    const trimmedEmail = email.trim();
    const trimmedAddress = address.trim();
    const trimmedPostal = postalCode.trim();

    if (!trimmedName || !trimmedEmail || !trimmedAddress || !trimmedPostal) {
      setErrorMsg('Please complete all required shipping fields.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address for order confirmation.');
      return;
    }
    if (trimmedAddress.length < 3) {
      setErrorMsg('Please enter a complete delivery street address.');
      return;
    }

    setErrorMsg('');
    const orderNumber = `VG-${Math.floor(1000 + Math.random() * 9000)}`;
    const nextReceipt: OrderReceipt = {
      orderNumber,
      customerName: trimmedName,
      email: trimmedEmail,
      shippingAddress: `${trimmedAddress}, ${trimmedPostal}`,
      paymentMethod,
      items: [...items],
      subtotal,
      shipping,
      total,
      placedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setReceipt(nextReceipt);
    onOrderPlaced?.(nextReceipt);
    onClearCart();
    setStep('receipt');
  };

  const handleCloseDrawer = () => {
    if (step === 'receipt') {
      setStep('cart');
      setReceipt(null);
    }
    setErrorMsg('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#0B0D11]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          onClick={handleCloseDrawer}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="w-full max-w-md bg-white dark:bg-[#14171F] h-full flex flex-col border-l border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setErrorMsg('');
                  setStep('cart');
                }}
                aria-label="Back to bag"
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-base font-semibold text-[#0B0D11] dark:text-white">
              {step === 'cart' && 'Shopping Bag'}
              {step === 'checkout' && 'Shipping & Payment'}
              {step === 'receipt' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close bag"
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Bag Items */}
        {step === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-slate-50 dark:bg-[#0B0D11] border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                  {qualifiesFreeShipping ? (
                    <span className="font-medium text-[#0D9488] dark:text-[#2CF6DC]">
                      Unlocked complimentary express shipping
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <span className="font-mono tabular-nums font-medium text-[#0B0D11] dark:text-white">
                        ${remainingForFree}
                      </span>{' '}
                      for free express shipping
                    </span>
                  )}
                  <span className="font-mono tabular-nums text-slate-400">
                    ${Math.min(subtotal, FREE_SHIPPING_THRESHOLD)} / ${FREE_SHIPPING_THRESHOLD}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0D9488] dark:bg-[#2CF6DC] transition-all duration-200"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-[#0B0D11] dark:text-white">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                    Select hardware from the catalog to configure finishes and add items.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.finish.id}`}
                      className="py-4 first:pt-0 flex gap-4"
                    >
                      <div
                        className={`w-16 h-20 rounded-lg ${
                          item.product.customImageUrl
                            ? 'bg-[#0B0D11] p-1'
                            : 'bg-[#F4F5F7] dark:bg-[#0B0D11] p-1.5'
                        } shrink-0 flex items-center justify-center`}
                      >
                        {item.product.customImageUrl ? (
                          <img
                            src={item.product.customImageUrl}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain rounded"
                          />
                        ) : (
                          <ProductIllustration
                            illustrationKey={item.product.illustrationKey}
                            finish={item.finish.id}
                            className="w-full h-full"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white truncate">
                            {item.product.name}
                          </h3>
                          <span className="font-mono tabular-nums text-sm font-medium text-[#0B0D11] dark:text-white shrink-0">
                            ${(item.product.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.finish.label}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-md">
                            <button
                              type="button"
                              aria-label="Decrease item quantity"
                              onClick={() =>
                                onUpdateQuantity(item.product.id, item.finish.id, -1)
                              }
                              className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-mono tabular-nums text-xs font-medium text-[#0B0D11] dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase item quantity"
                              onClick={() =>
                                onUpdateQuantity(item.product.id, item.finish.id, 1)
                              }
                              className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.finish.id)}
                            aria-label={`Remove ${item.product.name}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#14171F] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>Express Shipping</span>
                    <span className="font-mono tabular-nums">
                      {shipping === 0 ? 'Free' : `$${shipping}`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between font-semibold text-[#0B0D11] dark:text-white">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">${total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setStep('checkout');
                  }}
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-y-auto">
            <div className="flex-1 px-6 py-5 space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Delivery Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="420 Market Street, Suite 300"
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-postal"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Postal Code
                </label>
                <input
                  id="checkout-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94105"
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setPaymentMethod('card');
                    }}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#0B0D11] dark:border-white bg-slate-50 dark:bg-slate-800 text-[#0B0D11] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B0D11] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Credit / Debit Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setPaymentMethod('cod');
                    }}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#0B0D11] dark:border-white bg-slate-50 dark:bg-slate-800 text-[#0B0D11] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B0D11] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#14171F] space-y-3">
              <div className="flex items-center justify-between text-sm font-semibold text-[#0B0D11] dark:text-white">
                <span>Order Total</span>
                <span className="font-mono tabular-nums">${total.toLocaleString()}</span>
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-medium text-white bg-[#0D9488] hover:bg-[#0f766e] rounded-lg transition-colors cursor-pointer"
              >
                Place Order · ${total.toLocaleString()}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Receipt Confirmation */}
        {step === 'receipt' && receipt && (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-[#0D9488] dark:text-[#2CF6DC] mb-3">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                <span className="text-sm font-semibold">
                  Order #{receipt.orderNumber} Confirmed
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Preparing shipment for{' '}
                <span className="font-medium text-[#0B0D11] dark:text-white">
                  {receipt.customerName}
                </span>
                . Confirmation sent to {receipt.email}.
              </p>

              <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Order Date</span>
                  <span className="font-mono tabular-nums text-[#0B0D11] dark:text-white">
                    {receipt.placedAt}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Shipping To</span>
                  <span className="text-right text-[#0B0D11] dark:text-white max-w-[200px]">
                    {receipt.shippingAddress}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Payment</span>
                  <span className="text-[#0B0D11] dark:text-white">
                    {receipt.paymentMethod === 'card' ? 'Card Authorized' : 'Cash on Delivery'}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Items Summary
                </p>
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {receipt.items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.finish.id}`}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-medium text-[#0B0D11] dark:text-white">
                          {item.product.name} × {item.quantity}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.finish.label}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-[#0B0D11] dark:text-white">
                        ${(item.product.price * item.quantity).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-[#0B0D11] dark:text-white">
                  <span>Total Paid</span>
                  <span className="font-mono tabular-nums">${receipt.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              className="mt-8 w-full py-3 px-4 text-sm font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
