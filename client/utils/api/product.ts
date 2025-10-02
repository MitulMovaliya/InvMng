export async function getProducts() {
  const token = localStorage.getItem("authToken");
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to fetch products",
      errorData.details ?? errorData.details
    );
  }
  const result = await response.json();
  return {
    data: {
      products: result.data,
    },
  };
}

export async function createProduct(
  name: string,
  description: string,
  sku: string,

  price: number,
  costPrice: number,
  stock: number,
  minStock: number,
  categoryId: string
) {
  const token = localStorage.getItem("authToken");
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name,
      description,
      sku,
      price,
      costPrice,
      stock,
      minStock,
      categoryId,
    }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to create product",
      errorData.details ?? errorData.details
    );
  }
  const result = await response.json();
  return {
    data: {
      product: result.data,
    },
  };
}

export async function updateProduct(
  id: string,
  name: string,
  description: string,
  sku: string,
  price: number,
  costPrice: number,
  stock: number,
  minStock: number,
  categoryId: string
) {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,

        description,
        sku,
        price,
        costPrice,
        stock,
        minStock,
        categoryId,
      }),
    }
  );
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to update product",
      errorData.details ?? errorData.details
    );
  }
  const result = await response.json();
  return {
    data: {
      product: result.data,
    },
  };
}
export async function deleteProduct(id: string) {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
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
      errorData.error || "Failed to delete product",
      errorData.details ?? errorData.details
    );
  }
  return {
    data: {
      success: true,
    },
  };
}
