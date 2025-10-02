interface GetPurchasesParams {
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export async function getPurchases(params: GetPurchasesParams = {}) {
  const token = localStorage.getItem("authToken");

  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append("page", params.page.toString());
  if (params.limit) queryParams.append("limit", params.limit.toString());
  if (params.search) queryParams.append("search", params.search);
  if (params.startDate) queryParams.append("startDate", params.startDate);
  if (params.endDate) queryParams.append("endDate", params.endDate);

  const url = `${process.env.NEXT_PUBLIC_API_URL}/purchases${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to fetch purchases",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return result.data;
}

export async function createPurchase(purchaseData: {
  supplierName: string;
  supplierPhone?: string;
  items: { productId: string; quantity: number; costPrice: number }[];
  discount: number;
}) {
  const token = localStorage.getItem("authToken");

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/purchases`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(purchaseData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to create purchase",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return result.data;
}
