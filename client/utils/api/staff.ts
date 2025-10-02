// API functions for staff/users management

export interface Staff {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

export interface CreateStaffRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface UpdateStaffRequest {
  firstName?: string;
  lastName?: string;
  role?: string;
  password?: string;
}

export async function getAllStaff(): Promise<Staff[]> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch staff");
  }

  const result = await response.json();
  return result.data;
}

export async function getStaffById(id: string): Promise<Staff> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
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
    throw new Error(errorData.error || "Failed to fetch staff member");
  }

  const result = await response.json();
  return result.data;
}

export async function createStaff(data: CreateStaffRequest): Promise<Staff> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to create staff member");
  }

  const result = await response.json();
  return result.data;
}

export async function updateStaff(
  id: string,
  data: UpdateStaffRequest
): Promise<Staff> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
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
    throw new Error(errorData.error || "Failed to update staff member");
  }

  const result = await response.json();
  return result.data;
}

export async function deleteStaff(id: string): Promise<void> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to delete staff member");
  }
}
