"use client";

import React, { useState, useEffect } from "react";
import { User, Store, Bell, Shield, Save, Loader2 } from "lucide-react";
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getShopSettings,
  updateShopSettings,
  UserProfile,
  ShopSettings,
} from "@/utils/api/settings";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";

type SettingsTab = "profile" | "business" | "security" | "notifications";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { user, hasRole, refreshUser } = useAuth();

  // Profile data
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  // Shop data
  const [shopData, setShopData] = useState<ShopSettings | null>(null);
  const [shopForm, setShopForm] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
  });

  // Password data
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    lowStockAlerts: true,
    salesReports: true,
    orderUpdates: true,
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const profile = await getUserProfile();
      setProfileData(profile);
      setProfileForm({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
      });

      if (hasRole("OWNER" as any)) {
        const shop = await getShopSettings();
        setShopData(shop);
        setShopForm({
          name: shop.name,
          address: shop.address || "",
          phone: shop.phone || "",
          email: shop.email || "",
        });
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch settings");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateUserProfile(profileForm);
      await refreshUser();
      toast.success("Profile updated successfully");
      fetchSettings();
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateShopSettings(shopForm);
      toast.success("Business information updated successfully");
      fetchSettings();
    } catch (error: any) {
      toast.error(error.message || "Failed to update business information");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setSaving(true);
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success("Password changed successfully");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      toast.error(error.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = () => {
    toast.success("Notification preferences saved");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-orange mx-auto"></div>
          <p className="mt-4 text-text-secondary">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
          <p className="text-text-secondary">
            Manage your application preferences and configurations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-primary-card rounded-lg border border-border-subtle p-4">
            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab("profile")}
                className={`flex items-center w-full px-3 py-2 text-left text-sm font-medium rounded-lg transition-colors ${
                  activeTab === "profile"
                    ? "bg-accent-orange text-white"
                    : "text-text-secondary hover:bg-primary-elevated hover:text-text-primary"
                }`}
              >
                <User className="mr-3 h-4 w-4" />
                Profile
              </button>
              {hasRole("OWNER" as any) && (
                <button
                  onClick={() => setActiveTab("business")}
                  className={`flex items-center w-full px-3 py-2 text-left text-sm font-medium rounded-lg transition-colors ${
                    activeTab === "business"
                      ? "bg-accent-orange text-white"
                      : "text-text-secondary hover:bg-primary-elevated hover:text-text-primary"
                  }`}
                >
                  <Store className="mr-3 h-4 w-4" />
                  Business
                </button>
              )}
              <button
                onClick={() => setActiveTab("security")}
                className={`flex items-center w-full px-3 py-2 text-left text-sm font-medium rounded-lg transition-colors ${
                  activeTab === "security"
                    ? "bg-accent-orange text-white"
                    : "text-text-secondary hover:bg-primary-elevated hover:text-text-primary"
                }`}
              >
                <Shield className="mr-3 h-4 w-4" />
                Security
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`flex items-center w-full px-3 py-2 text-left text-sm font-medium rounded-lg transition-colors ${
                  activeTab === "notifications"
                    ? "bg-accent-orange text-white"
                    : "text-text-secondary hover:bg-primary-elevated hover:text-text-primary"
                }`}
              >
                <Bell className="mr-3 h-4 w-4" />
                Notifications
              </button>
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          {/* Profile Settings */}
          {activeTab === "profile" && (
            <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                Profile Information
              </h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.firstName}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          firstName: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                      placeholder="Enter first name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.lastName}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          lastName: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                      placeholder="Enter last name"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, email: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                    placeholder="Enter email address"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Role
                  </label>
                  <input
                    type="text"
                    value={profileData?.role || ""}
                    disabled
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Update Profile
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Business Settings */}
          {activeTab === "business" && hasRole("OWNER" as any) && (
            <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                Business Information
              </h3>
              <form onSubmit={handleUpdateShop} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={shopForm.name}
                    onChange={(e) =>
                      setShopForm({ ...shopForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                    placeholder="Enter business name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Business Address
                  </label>
                  <textarea
                    rows={3}
                    value={shopForm.address}
                    onChange={(e) =>
                      setShopForm({ ...shopForm, address: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                    placeholder="Enter business address"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={shopForm.phone}
                      onChange={(e) =>
                        setShopForm({ ...shopForm, phone: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={shopForm.email}
                      onChange={(e) =>
                        setShopForm({ ...shopForm, email: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                      placeholder="Enter business email"
                    />
                  </div>
                </div>
                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Update Business Info
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === "security" && (
            <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                Change Password
              </h3>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        currentPassword: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                    placeholder="Enter current password"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                    placeholder="Enter new password"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
                    placeholder="Confirm new password"
                    required
                  />
                </div>
                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Change Password
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === "notifications" && (
            <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                Notification Preferences
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-primary-elevated rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Low Stock Alerts
                    </p>
                    <p className="text-sm text-text-secondary">
                      Get notified when products are running low
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.lowStockAlerts}
                    onChange={(e) =>
                      setNotifications({
                        ...notifications,
                        lowStockAlerts: e.target.checked,
                      })
                    }
                    className="h-4 w-4 text-accent-orange focus:ring-accent-orange border-gray-300 rounded"
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-primary-elevated rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Sales Reports
                    </p>
                    <p className="text-sm text-text-secondary">
                      Receive daily/weekly sales reports
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.salesReports}
                    onChange={(e) =>
                      setNotifications({
                        ...notifications,
                        salesReports: e.target.checked,
                      })
                    }
                    className="h-4 w-4 text-accent-orange focus:ring-accent-orange border-gray-300 rounded"
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-primary-elevated rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Order Updates
                    </p>
                    <p className="text-sm text-text-secondary">
                      Get updates on purchase orders
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.orderUpdates}
                    onChange={(e) =>
                      setNotifications({
                        ...notifications,
                        orderUpdates: e.target.checked,
                      })
                    }
                    className="h-4 w-4 text-accent-orange focus:ring-accent-orange border-gray-300 rounded"
                  />
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={handleSaveNotifications}
                  className="flex items-center gap-2 px-4 py-2 bg-accent-orange text-white rounded-lg hover:bg-accent-orange/90 transition-colors"
                >
                  <Save className="h-4 w-4" />
                  Save Preferences
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
