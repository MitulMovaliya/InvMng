"use client";
import React, { useEffect, useState } from "react";
import {
  ShoppingCart,
  Search,
  Eye,
  Printer,
  Download,
  Plus,
  RefreshCw,
} from "lucide-react";
import { getSales } from "@/utils/api/sales";
import { Sale } from "@/types";
import SaleDetailModal from "@/components/SaleDetailModal";
import Link from "next/link";

interface SalesData {
  sales: Sale[];
  pagination: {
    total: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
}

export default function SalesPage() {
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDateRange, setSelectedDateRange] = useState("");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchSales();
  }, [currentPage, selectedDateRange]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchSales();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  async function fetchSales() {
    try {
      setLoading(true);

      const params = {
        page: currentPage,
        limit: 10,
        ...(searchTerm && { search: searchTerm }),
        ...(selectedDateRange && { startDate: selectedDateRange }),
      };

      const data = await getSales(params);
      setSalesData(data);
    } catch (error) {
      console.error("Error fetching sales:", error);
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleViewSale = (sale: Sale) => {
    setSelectedSale(sale);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSale(null);
  };

  // const handlePrintReceipt = (sale: Sale) => {
  //   // Implement print functionality
  //   console.log("Print receipt for sale:", sale.saleNumber);
  // };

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
  const handleExport = () => {
    let data =
      "Sale Number,Customer Name,Items,Final Amount,Payment Method,Status,Date,Time\n";
    salesData?.sales.forEach((sale) => {
      data += `${sale.saleNumber},${sale.customerName || "Walk-in Customer"},${sale.saleItems?.length || 0},${sale.finalAmount},${sale.paymentMethod},${sale.status},${formatDate(sale.createdAt.toString())}\n`;
    });
    const blob = new Blob([data], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("hidden", "");
    a.setAttribute("href", url);
    a.setAttribute("download", "sales_export.csv");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Sales</h1>
          <p className="text-text-secondary">
            Track and manage your sales transactions
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchSales}
            className="flex items-center gap-2 px-4 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <Link href="/dashboard/pos">
            <button className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors">
              <Plus className="h-4 w-4" />
              New Sale
            </button>
          </Link>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <input
            type="text"
            placeholder="Search by sale number, customer name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={selectedDateRange}
            onChange={(e) => setSelectedDateRange(e.target.value)}
            className="px-4 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
          >
            <option value="">All Time</option>
            <option value={new Date().toISOString().split("T")[0]}>
              Today
            </option>
            <option
              value={
                new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                  .toISOString()
                  .split("T")[0]
              }
            >
              Last 7 Days
            </option>
            <option
              value={
                new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                  .toISOString()
                  .split("T")[0]
              }
            >
              Last 30 Days
            </option>
          </select>
          {/* <button className="flex items-center gap-2 px-4 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors">
            <Filter className="h-4 w-4" />
            Filter
          </button> */}
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-primary-card rounded-lg border border-border-subtle overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-text-secondary">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 mx-auto mb-4 animate-spin" />
              <p>Loading sales...</p>
            </div>
          </div>
        ) : !salesData || salesData.sales.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-text-secondary p-6">
            <div className="text-center">
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No sales found</p>
              <p className="text-sm">
                {searchTerm || selectedDateRange
                  ? "Try adjusting your search or filter criteria"
                  : "Sales will appear here once you start making transactions"}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="px-6 py-4 border-b border-border-subtle">
              <h3 className="text-lg font-semibold text-text-primary">
                Sales History ({salesData.pagination.total} total)
              </h3>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary-elevated">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Sale #
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Items
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {salesData.sales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-primary-elevated transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-text-primary">
                          {sale.saleNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-text-primary">
                          {sale.customerName || "Walk-in Customer"}
                        </div>
                        {sale.customerPhone && (
                          <div className="text-xs text-text-secondary">
                            {sale.customerPhone}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-text-primary">
                          {sale.saleItems?.length || 0} items
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-text-primary">
                          {formatCurrency(sale.finalAmount)}
                        </div>
                        {sale.discount > 0 && (
                          <div className="text-xs text-text-secondary">
                            Discount: {sale.discount}%
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-text-primary">
                          {sale.paymentMethod}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(sale.status)}`}
                        >
                          {sale.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-text-primary">
                          {formatDate(sale.createdAt.toString())}
                        </div>
                        {sale.user && (
                          <div className="text-xs text-text-secondary">
                            by {sale.user.firstName} {sale.user.lastName}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewSale(sale)}
                            title="View Details"
                            className="text-accent-orange hover:text-accent-orange/80 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {salesData.pagination.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-border-subtle">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-text-secondary">
                    Showing{" "}
                    {(salesData.pagination.currentPage - 1) *
                      salesData.pagination.perPage +
                      1}{" "}
                    to{" "}
                    {Math.min(
                      salesData.pagination.currentPage *
                        salesData.pagination.perPage,
                      salesData.pagination.total
                    )}{" "}
                    of {salesData.pagination.total} results
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setCurrentPage(Math.max(1, currentPage - 1))
                      }
                      disabled={currentPage === 1}
                      className="px-3 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-2 text-sm">
                      Page {salesData.pagination.currentPage} of{" "}
                      {salesData.pagination.totalPages}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPage(
                          Math.min(
                            salesData.pagination.totalPages,
                            currentPage + 1
                          )
                        )
                      }
                      disabled={currentPage === salesData.pagination.totalPages}
                      className="px-3 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sale Detail Modal */}
      <SaleDetailModal
        sale={selectedSale}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
