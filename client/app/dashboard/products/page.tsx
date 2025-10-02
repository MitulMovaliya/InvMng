"use client";
import React, { useEffect, useState } from "react";
import { Package, Plus, Search, Filter, Trash2, Edit } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllCategories } from "@/utils/api/categories";
import toast from "react-hot-toast";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "@/utils/api/product";

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  costPrice: number;
  price: number;
  stock: number;
  minStock: number;
  category: { id: string; name: string; description?: string };
}

interface Category {
  id: string;
  name: string;
}

export default function ProductsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    categoryId: "",
    costPrice: "",
    price: "",
    stock: "",
    minStock: "",
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  async function fetchCategories() {
    try {
      const response = await getAllCategories();
      setCategories(response.data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load categories. Please try again."
      );
    }
  }

  async function fetchProducts() {
    try {
      const response = await getProducts();
      setProducts(response.data.products);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load products. Please try again."
      );
    }
  }

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(
          editingProduct.id,
          formData.name,
          formData.description,
          formData.sku,
          parseFloat(formData.price),
          parseFloat(formData.costPrice),
          parseInt(formData.stock, 10),
          parseInt(formData.minStock, 10),
          formData.categoryId
        );
        toast.success("Product updated successfully!");
      } else {
        await createProduct(
          formData.name,
          formData.description,
          formData.sku,
          parseFloat(formData.price),
          parseFloat(formData.costPrice),
          parseInt(formData.stock, 10),
          parseInt(formData.minStock, 10),
          formData.categoryId
        );
        toast.success("Product created successfully!");
      }
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit form. Please try again."
      );
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      description: product.description || "",
      categoryId: product.categoryId,
      costPrice: product.costPrice.toString(),
      price: product.price.toString(),
      stock: product.stock.toString(),
      minStock: product.minStock.toString(),
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      sku: "",
      description: "",
      categoryId: "",
      costPrice: "",
      price: "",
      stock: "",
      minStock: "",
    });
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }
    try {
      await deleteProduct(id);
      toast.success("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete product. Please try again."
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Products</h1>
          <p className="text-text-secondary">Manage your inventory products</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filters and Search */}
      {/* <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors">
          <Filter className="h-4 w-4" />
          Filter
        </button>
      </div> */}

      {/* Product Form */}
      {showForm && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>
            <Button variant="secondary" size="sm" onClick={resetForm}>
              Cancel
            </Button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <Input
              label="Product Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />

            <Input
              label="SKU"
              value={formData.sku}
              onChange={(e) =>
                setFormData({ ...formData, sku: e.target.value })
              }
              required
            />

            <div className="md:col-span-2">
              <Input
                label="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) =>
                  setFormData({ ...formData, categoryId: e.target.value })
                }
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Cost Price"
              type="number"
              step="0.01"
              value={formData.costPrice}
              onChange={(e) =>
                setFormData({ ...formData, costPrice: e.target.value })
              }
              required
            />

            <Input
              label="Selling Price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              required
            />

            <Input
              label="Stock Quantity"
              type="number"
              value={formData.stock}
              onChange={(e) =>
                setFormData({ ...formData, stock: e.target.value })
              }
              required
            />

            <Input
              label="Minimum Stock"
              type="number"
              value={formData.minStock}
              onChange={(e) =>
                setFormData({ ...formData, minStock: e.target.value })
              }
              required
            />

            <div className="md:col-span-2">
              <Button type="submit" className="w-full">
                {editingProduct ? "Update Product" : "Add Product"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <Package className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{product.name}</h3>
                  <p className="text-sm text-gray-400">SKU: {product.sku}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleEdit(product)}
                >
                  <Edit className="w-3 h-3" />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(product.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Category:</span>
                <span className="text-white">{product.category.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Cost Price:</span>
                <span className="text-white">₹{product.costPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Selling Price:</span>
                <span className="text-white">₹{product.price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Stock:</span>
                <span
                  className={`font-semibold ${
                    product.stock <= product.minStock
                      ? "text-red-400"
                      : "text-green-400"
                  }`}
                >
                  {product.stock}
                </span>
              </div>
              {product.stock <= product.minStock && (
                <div className="bg-red-500/20 border border-red-500/50 rounded p-2 mt-2">
                  <p className="text-red-400 text-xs">Low Stock Alert!</p>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {products.length === 0 && (
        <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
          <div className="flex items-center justify-center h-64 text-text-secondary">
            <div className="text-center">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No products found</p>
              <p className="text-sm">Start by adding your first product</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
