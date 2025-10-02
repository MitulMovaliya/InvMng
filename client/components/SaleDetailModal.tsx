"use client";
import React, { useRef } from "react";
import { X, Printer, Calendar, User, Phone, CreditCard } from "lucide-react";
import { Sale } from "@/types";
import PrintableReceipt from "@/components/PrintableReceipt";
import { useAuth } from "@/contexts/AuthContext";

interface SaleDetailModalProps {
  sale: Sale | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function SaleDetailModal({
  sale,
  isOpen,
  onClose,
}: SaleDetailModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();
  const shop = user?.shop;

  if (!isOpen || !sale) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "REFUNDED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Printable Receipt - Hidden on screen, visible on print */}
      <PrintableReceipt
        ref={printRef}
        receiptNumber={sale.saleNumber}
        date={new Date(sale.createdAt)}
        customerName={sale.customerName}
        customerPhone={sale.customerPhone}
        items={
          sale.saleItems?.map((item) => ({
            name: item.product?.name || "Unknown Product",
            sku: item.product?.sku,
            quantity: item.quantity,
            price: item.unitPrice,
            total: item.totalPrice,
          })) || []
        }
        subtotal={sale.totalAmount}
        discount={sale.discount}
        discountAmount={(sale.totalAmount * sale.discount) / 100}
        total={sale.finalAmount}
        paymentMethod={sale.paymentMethod}
        cashierName={
          sale.user ? `${sale.user.firstName} ${sale.user.lastName}` : undefined
        }
        shopName={shop?.name}
        shopAddress={shop?.address}
        shopPhone={shop?.phone}
        shopEmail={shop?.email}
      />

      {/* Modal - Hidden on print */}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 print:hidden">
        <div className="bg-primary-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border-subtle">
            <div>
              <h2 className="text-xl font-semibold text-text-primary">
                Sale Details
              </h2>
              <p className="text-sm text-text-secondary">{sale.saleNumber}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="p-2 text-text-secondary hover:text-text-primary hover:bg-primary-elevated rounded-lg transition-colors"
                title="Print Receipt"
              >
                <Printer className="h-5 w-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-text-secondary hover:text-text-primary hover:bg-primary-elevated rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Status and Date */}
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(sale.status)}`}
              >
                {sale.status}
              </span>
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Calendar className="h-4 w-4" />
                {formatDate(sale.createdAt.toString())}
              </div>
            </div>

            {/* Customer Info */}
            <div className="bg-primary-elevated rounded-lg p-4">
              <h3 className="font-medium text-text-primary mb-3">
                Customer Information
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-text-secondary" />
                  <span className="text-sm text-text-primary">
                    {sale.customerName || "Walk-in Customer"}
                  </span>
                </div>
                {sale.customerPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-text-secondary" />
                    <span className="text-sm text-text-primary">
                      {sale.customerPhone}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-primary-elevated rounded-lg p-4">
              <h3 className="font-medium text-text-primary mb-3">
                Payment Information
              </h3>
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-text-secondary" />
                <span className="text-sm text-text-primary">
                  {sale.paymentMethod}
                </span>
              </div>
            </div>

            {/* Sale Items */}
            <div>
              <h3 className="font-medium text-text-primary mb-3">Items</h3>
              <div className="border border-border-subtle rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-primary-elevated">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">
                        Qty
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {sale.saleItems?.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-text-primary">
                            {item.product?.name || "Unknown Product"}
                          </div>
                          {item.product?.sku && (
                            <div className="text-xs text-text-secondary">
                              SKU: {item.product.sku}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-text-primary">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-text-primary">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-medium text-text-primary">
                          {formatCurrency(item.totalPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total Summary */}
            <div className="border-t border-border-subtle pt-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Subtotal:</span>
                  <span className="text-text-primary">
                    {formatCurrency(sale.totalAmount)}
                  </span>
                </div>
                {sale.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">
                      Discount ({sale.discount}%):
                    </span>
                    <span className="text-red-600">
                      -
                      {formatCurrency((sale.totalAmount * sale.discount) / 100)}
                    </span>
                  </div>
                )}
                {sale.tax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Tax:</span>
                    <span className="text-text-primary">
                      {formatCurrency(sale.tax)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold pt-2 border-t border-border-subtle">
                  <span className="text-text-primary">Total:</span>
                  <span className="text-text-primary">
                    {formatCurrency(sale.finalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Staff Info */}
            {sale.user && (
              <div className="text-xs text-text-secondary pt-4 border-t border-border-subtle">
                Sale processed by: {sale.user.firstName} {sale.user.lastName}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
