"use client";
import React, { useEffect, useState } from "react";
import { Tag, Plus, Search, Edit, Trash2 } from "lucide-react";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
} from "@/utils/api/categories";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/Textarea";
import toast from "react-hot-toast";

interface Category {
  id: string;
  name: string;
  description?: string;
  _count: {
    products: number;
  };
  createdAt: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  async function fetchCategories() {
    try {
      const response = await getAllCategories();
      setCategories(response.data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await updateCategory(
          editingCategory.id,
          formData.name,
          formData.description
        );
        toast.success("Category updated successfully!");
      } else {
        await createCategory(formData.name, formData.description);
        toast.success("Category created successfully!");
      }

      fetchCategories();
      resetForm();
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error(
        error instanceof Error ? error.message : "Error saving category"
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) {
      return;
    }
    try {
      await deleteCategory(id);
      toast.success("Category deleted successfully!");
      fetchCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error(
        error instanceof Error ? error.message : "Error deleting category"
      );
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
    });
    setEditingCategory(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Categories</h1>
          <p className="text-text-secondary">
            Organize your products into categories
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {/* Search */}
      {/* <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <input
            type="text"
            placeholder="Search categories..."
            className="w-full pl-10 pr-4 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
          />
        </div>
      </div> */}

      {/* Category Form */}
      {showForm && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">
              {editingCategory ? "Edit Category" : "Add New Category"}
            </h2>
            <Button variant="secondary" size="sm" onClick={resetForm}>
              Cancel
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Category Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />

            <Textarea
              label="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
            />

            <Button type="submit" className="w-full">
              {editingCategory ? "Update Category" : "Add Category"}
            </Button>
          </form>
        </Card>
      )}

      {/* Categories List */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Card key={category.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <Tag className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{category.name}</h3>
                  <p className="text-sm text-gray-400">
                    {category._count.products} products
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleEdit(category)}
                >
                  <Edit className="w-3 h-3" />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(category.id)}
                  disabled={category._count.products > 0}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>

            {category.description && (
              <p className="text-gray-400 text-sm">{category.description}</p>
            )}

            {category._count.products > 0 && (
              <div className="mt-4 p-2 bg-green-500/20 border border-green-500/50 rounded">
                <p className="text-green-400 text-xs">
                  Cannot delete - has {category._count.products} products
                </p>
              </div>
            )}
          </Card>
        ))}
      </div>
      {categories.length === 0 && (
        <div className="bg-primary-card rounded-lg border border-border-subtle">
          <div className="p-6">
            <div className="flex items-center justify-center h-64 text-text-secondary">
              <div className="text-center">
                <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No categories found</p>
                <p className="text-sm">
                  Create categories to organize your products
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
