"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  User,
  Search,
  CheckCircle,
  Printer,
} from "lucide-react";
import { Product } from "@/types";
import { getProducts } from "@/utils/api/product";
import { createSale } from "@/utils/api/sales";
import toast from "react-hot-toast";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Customer info
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // Payment
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [discount, setDiscount] = useState(0); // Discount as percentage (0-100)

  // Success state
  const [saleComplete, setSaleComplete] = useState(false);
  const [lastSaleReceipt, setLastSaleReceipt] = useState<string>("");

  // Print ref
  const printRef = useRef<HTMLDivElement>(null);

  // Currency formatter
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response.data.products);
      setFilteredProducts(response.data.products);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;

    const existingItem = cart.find((item) => item.product.id === product.id);
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(
          cart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        );
      }
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = products.find((p) => p.id === productId);
    if (product && newQuantity <= product.stock) {
      setCart(
        cart.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setDiscount(0);
    setSaleComplete(false);
  };

  const calculateSubtotal = () => {
    return cart.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  };

  const calculateTax = () => {
    // Assuming 10% tax rate - you can make this configurable
    return calculateSubtotal() * 0;
  };

  const calculateDiscountAmount = () => {
    return (calculateSubtotal() * discount) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() - calculateDiscountAmount();
  };

  const processSale = async () => {
    if (cart.length === 0) return;

    setProcessing(true);
    try {
      const saleData = {
        customerName: customerName || undefined,
        customerPhone: customerPhone || undefined,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        discount: discount,
        paymentMethod,
      };

      const result = await createSale(saleData);

      // Generate receipt number (you can use the actual sale number from backend)
      const receiptNumber = `RCPT-${Date.now()}`;
      setLastSaleReceipt(receiptNumber);

      setSaleComplete(true);
      toast.success("Sale completed successfully!");

      // Auto-clear after 5 seconds
      setTimeout(() => {
        clearCart();
      }, 5000);
    } catch (error) {
      console.error("Error processing sale:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to process sale. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (saleComplete) {
    return (
      <>
        {/* Success Screen */}
        <div className="flex items-center justify-center min-h-[600px]">
          <div className="text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-text-primary mb-2">
              Sale Completed!
            </h2>
            <p className="text-text-secondary mb-6">
              Receipt Number:{" "}
              <span className="font-mono">{lastSaleReceipt}</span>
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={clearCart}
                className="px-6 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Point of Sale
          </h1>
          <p className="text-text-secondary">Process sales transactions</p>
        </div>
        <button
          onClick={clearCart}
          className="flex items-center gap-2 px-4 py-2 bg-text-secondary text-white rounded-lg hover:bg-text-secondary/90 transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Search and Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Search */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Add Products
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
              <input
                type="text"
                placeholder="Search products by name, SKU, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
              />
            </div>
          </div>

          {/* Product Grid */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Products ({filteredProducts.length})
            </h3>
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-text-secondary">Loading products...</div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex items-center justify-center h-32 border-2 border-dashed border-border-subtle rounded-lg text-text-secondary">
                <div className="text-center">
                  <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No products found</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      product.stock <= 0
                        ? "bg-primary-elevated border-border-subtle cursor-not-allowed"
                        : "bg-primary-card border-border-subtle hover:border-accent-orange hover:shadow-md"
                    }`}
                    onClick={() => addToCart(product)}
                  >
                    <h4 className="font-medium text-text-primary text-sm mb-1 truncate">
                      {product.name}
                    </h4>
                    <p className="text-xs text-text-secondary mb-2">
                      SKU: {product.sku || "N/A"}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-accent-orange">
                        {formatCurrency(product.price)}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          product.stock <= 0
                            ? "bg-red-100 text-red-800"
                            : product.stock <= product.minStock
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                        }`}
                      >
                        Stock: {product.stock}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cart and Checkout */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Customer name (optional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent text-sm"
              />
              <input
                type="tel"
                placeholder="Phone number (optional)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Cart */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Cart ({cart.length} items)
            </h3>

            {/* Cart Items */}
            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-text-secondary">
                  <div className="text-center">
                    <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Cart is empty</p>
                  </div>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 p-3 bg-primary-elevated rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-text-primary text-sm">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-text-secondary">
                        {formatCurrency(item.product.price)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                        className="p-1 hover:bg-primary-elevated rounded"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        className="p-1 hover:bg-primary-elevated rounded"
                        disabled={item.quantity >= item.product.stock}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 hover:bg-red-100 text-red-600 rounded ml-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Discount */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-text-primary mb-2">
                Discount (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={discount}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setDiscount(Math.min(100, Math.max(0, value)));
                }}
                className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent text-sm"
              />
            </div>

            {/* Cart Total */}
            <div className="border-t border-border-subtle pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Subtotal:</span>
                <span className="text-text-primary">
                  {formatCurrency(calculateSubtotal())}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">
                    Discount ({discount}%):
                  </span>
                  <span className="text-red-600">
                    -{formatCurrency(calculateDiscountAmount())}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold border-t border-border-subtle pt-2">
                <span className="text-text-primary">Total:</span>
                <span className="text-text-primary">
                  {formatCurrency(calculateTotal())}
                </span>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Payment Method
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaymentMethod("CARD")}
                  className={`flex items-center justify-center gap-2 px-4 py-2 border rounded-lg transition-colors ${
                    paymentMethod === "CARD"
                      ? "border-accent-orange bg-accent-orange/10 text-accent-orange"
                      : "border-border-subtle hover:bg-primary-elevated"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  Card
                </button>
                <button
                  onClick={() => setPaymentMethod("CASH")}
                  className={`flex items-center justify-center gap-2 px-4 py-2 border rounded-lg transition-colors ${
                    paymentMethod === "CASH"
                      ? "border-accent-orange bg-accent-orange/10 text-accent-orange"
                      : "border-border-subtle hover:bg-primary-elevated"
                  }`}
                >
                  Cash
                </button>
              </div>

              <button
                onClick={processSale}
                disabled={cart.length === 0 || processing}
                className="w-full py-3 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors font-semibold disabled:bg-text-secondary/50 disabled:cursor-not-allowed"
              >
                {processing
                  ? "Processing..."
                  : `Process Payment (${formatCurrency(calculateTotal())})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
