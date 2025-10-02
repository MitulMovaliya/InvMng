// API functions for settings

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

export interface ShopSettings {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateShopRequest {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
}

export async function getUserProfile(): Promise<UserProfile> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/settings/profile`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch profile");
  }

  const result = await response.json();
  return result.data;
}

export async function updateUserProfile(
  data: UpdateProfileRequest
): Promise<UserProfile> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/settings/profile`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to update profile");
  }

  const result = await response.json();
  return result.data;
}

export async function changePassword(
  data: ChangePasswordRequest
): Promise<void> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/settings/change-password`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to change password");
  }
}

export async function getShopSettings(): Promise<ShopSettings> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/settings/shop`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch shop settings");
  }

  const result = await response.json();
  return result.data;
}

export async function updateShopSettings(
  data: UpdateShopRequest
): Promise<ShopSettings> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/settings/shop`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to update shop settings");
  }

  const result = await response.json();
  return result.data;
}
