"use client";

import React, { useState, useEffect } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  User,
  Search,
  CheckCircle,
  Phone,
} from "lucide-react";
import { Product } from "@/types";
import { getProducts } from "@/utils/api/product";
import { createPurchase } from "@/utils/api/purchases";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface CartItem {
  product: Product;
  quantity: number;
  costPrice: number;
}

export default function PurchaseOrderPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Supplier info
  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");

  // Discount
  const [discount, setDiscount] = useState(0); // Discount as percentage (0-100)

  // Success state
  const [purchaseComplete, setPurchaseComplete] = useState(false);
  const [lastPurchaseNumber, setLastPurchaseNumber] = useState<string>("");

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
    const existingItem = cart.find((item) => item.product.id === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          product,
          quantity: 1,
          costPrice: product.costPrice || 0,
        },
      ]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(
      cart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const updateCostPrice = (productId: string, newCostPrice: number) => {
    if (newCostPrice < 0) return;

    setCart(
      cart.map((item) =>
        item.product.id === productId
          ? { ...item, costPrice: newCostPrice }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setSupplierName("");
    setSupplierPhone("");
    setDiscount(0);
    setPurchaseComplete(false);
  };

  const calculateSubtotal = () => {
    return cart.reduce(
      (total, item) => total + item.costPrice * item.quantity,
      0
    );
  };

  const calculateDiscountAmount = () => {
    return (calculateSubtotal() * discount) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscountAmount();
  };

  const processPurchase = async () => {
    if (cart.length === 0) {
      toast.error("Please add items to the cart");
      return;
    }

    if (!supplierName.trim()) {
      toast.error("Please enter supplier name");
      return;
    }

    if (!supplierPhone.trim()) {
      toast.error("Please enter supplier phone number");
      return;
    }

    setProcessing(true);
    try {
      const purchaseData = {
        supplierName: supplierName,
        supplierPhone: supplierPhone || undefined,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          costPrice: item.costPrice,
        })),
        discount: discount,
      };

      const result = await createPurchase(purchaseData);

      setLastPurchaseNumber(result.purchaseNumber || "N/A");
      setPurchaseComplete(true);
      toast.success("Purchase order completed successfully!");

      // Redirect after 3 seconds
      setTimeout(() => {
        router.push("/dashboard/purchases");
      }, 3000);
    } catch (error) {
      console.error("Error processing purchase:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to process purchase. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (purchaseComplete) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">
            Purchase Order Completed!
          </h2>
          <p className="text-text-secondary mb-6">
            Purchase Number:{" "}
            <span className="font-mono">{lastPurchaseNumber}</span>
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={clearCart}
              className="px-6 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors"
            >
              New Purchase Order
            </button>
            <button
              onClick={() => router.push("/dashboard/purchases")}
              className="px-6 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors"
            >
              View All Purchases
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Create Purchase Order
          </h1>
          <p className="text-text-secondary">
            Record new purchase transactions from suppliers
          </p>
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
                  <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No products found</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="border rounded-lg p-4 cursor-pointer transition-colors bg-primary-card border-border-subtle hover:border-accent-orange hover:shadow-md"
                    onClick={() => addToCart(product)}
                  >
                    <h4 className="font-medium text-text-primary text-sm mb-1 truncate">
                      {product.name}
                    </h4>
                    <p className="text-xs text-text-secondary mb-2">
                      SKU: {product.sku || "N/A"}
                    </p>
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-text-secondary">
                          Selling:
                        </span>
                        <span className="text-sm font-semibold text-accent-orange">
                          {formatCurrency(product.price)}
                        </span>
                      </div>
                      {product.costPrice && (
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-text-secondary">
                            Cost:
                          </span>
                          <span className="text-sm text-text-primary">
                            {formatCurrency(product.costPrice)}
                          </span>
                        </div>
                      )}
                      <span className="text-xs text-text-secondary">
                        Current Stock: {product.stock}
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
          {/* Supplier Info */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Supplier Information
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Supplier Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter supplier name"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={supplierPhone}
                    onChange={(e) => setSupplierPhone(e.target.value)}
                    className="w-full pl-10 px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent text-sm"
                    required
                  />
                </div>
              </div>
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
                    <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Cart is empty</p>
                  </div>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="p-3 bg-primary-elevated rounded-lg space-y-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-text-primary text-sm">
                          {item.product.name}
                        </h4>
                        <p className="text-xs text-text-secondary">
                          {item.product.sku || "N/A"}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 hover:bg-red-100 text-red-600 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-text-secondary">
                        Quantity:
                      </span>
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
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Cost Price Input */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-text-secondary">
                        Cost Price:
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.costPrice}
                        onChange={(e) =>
                          updateCostPrice(
                            item.product.id,
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-24 px-2 py-1 text-sm border border-border-subtle rounded focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                      />
                    </div>

                    {/* Item Total */}
                    <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
                      <span className="text-xs text-text-secondary">
                        Total:
                      </span>
                      <span className="text-sm font-semibold text-text-primary">
                        {formatCurrency(item.costPrice * item.quantity)}
                      </span>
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

          {/* Submit */}
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <button
              onClick={processPurchase}
              disabled={
                cart.length === 0 ||
                processing ||
                !supplierName.trim() ||
                !supplierPhone.trim()
              }
              className="w-full py-3 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors font-semibold disabled:bg-text-secondary/50 disabled:cursor-not-allowed"
            >
              {processing
                ? "Processing..."
                : `Complete Purchase (${formatCurrency(calculateTotal())})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
