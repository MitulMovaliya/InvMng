export async function getAllCategories() {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/categories`,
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
    throw new Error(
      errorData.error || "Failed to fetch categories",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return {
    data: {
      categories: result.data,
    },
  };
}

export async function createCategory(name: string, description: string) {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/categories`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, description }),
    }
  );
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to create category",
      errorData.details ?? errorData.details
    );
  }
  const result = await response.json();
  return result.data;
}

export async function updateCategory(
  id: string,
  name: string,
  description: string
) {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, description }),
    }
  );
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to update category",
      errorData.details ?? errorData.details
    );
  }
  const result = await response.json();
  return result.data;
}

export async function deleteCategory(id: string) {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`,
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
    throw new Error(
      errorData.error || "Failed to delete category",
      errorData.details ?? errorData.details
    );
  }
  const result = await response.json();
  return result.data;
}
