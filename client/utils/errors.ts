// API Error Handler for Frontend

export class APIError extends Error {
  constructor(
    public message: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = "APIError";
  }
}

export const handleAPIError = (error: any): never => {
  if (error instanceof APIError) {
    throw error;
  }

  if (error instanceof TypeError && error.message.includes("fetch")) {
    throw new APIError(
      "Unable to connect to the server. Please check your internet connection.",
      0
    );
  }

  throw new APIError(
    error.message || "An unexpected error occurred",
    error.statusCode || 500,
    error.details
  );
};

export const fetchWithError = async (
  url: string,
  options?: RequestInit
): Promise<Response> => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.message || `HTTP error! status: ${response.status}`,
        response.status,
        errorData
      );
    }

    return response;
  } catch (error: any) {
    if (error instanceof APIError) {
      throw error;
    }
    return handleAPIError(error);
  }
};
