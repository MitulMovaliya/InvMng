interface GetSalesParams {
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export async function getSales(params: GetSalesParams = {}) {
  const token = localStorage.getItem("authToken");

  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append("page", params.page.toString());
  if (params.limit) queryParams.append("limit", params.limit.toString());
  if (params.search) queryParams.append("search", params.search);
  if (params.startDate) queryParams.append("startDate", params.startDate);
  if (params.endDate) queryParams.append("endDate", params.endDate);

  const url = `${process.env.NEXT_PUBLIC_API_URL}/sales${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;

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
      errorData.error || "Failed to fetch sales",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return result.data;
}

export async function createSale(saleData: {
  customerName?: string;
  customerPhone?: string;
  items: { productId: string; quantity: number }[];
  discount?: number;
  paymentMethod?: string;
}) {
  const token = localStorage.getItem("authToken");

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sales`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(saleData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || "Failed to create sale",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return result.data;
}
