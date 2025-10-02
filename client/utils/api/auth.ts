import { LoginRequest, SignupRequest } from "@/types";

export async function registerUser(formData: SignupRequest) {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    console.log(errorData);
    throw new Error(
      errorData.error || "Failed to register user",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return {
    data: {
      token: result.data?.token || result.token,
      user: result.data?.user || result.user || result.data,
    },
  };
}

export async function loginUser(formData: LoginRequest) {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    console.log(errorData);
    throw new Error(
      errorData.error || "Failed to login user",
      errorData.details ?? errorData.details
    );
  }

  const result = await response.json();
  return {
    data: {
      token: result.data?.token || result.token,
      user: result.data?.user || result.user || result.data,
    },
  };
}

export async function localUserFromToken() {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("No token found");
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/profile`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    if (response.status == 401) {
      localStorage.removeItem("authToken");
    }
    throw new Error(
      errorData.error || "Failed to retrieve user",
      errorData.details ?? errorData.details
    );
  }

  return response.json();
}
