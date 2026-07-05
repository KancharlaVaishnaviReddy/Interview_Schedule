const API_BASE_URL = "http://127.0.0.1:8000";

interface AuthResponse {
  access_token: string;
  token_type: string;
}

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

interface JobDescription {
  id: string;
  title: string;
  description: string;
  matching_threshold: number;
  jd_file_path?: string;
  jd_text?: string;
  uploaded_by?: string;
  upload_date?: string;
}

export const signup = async (data: any ): Promise<User> => {
  const response = await fetch(`${API_BASE_URL}/users/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to sign up");
  }
  return response.json();
};

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await fetch(`${API_BASE_URL}/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to log in");
  }
  const data: AuthResponse = await response.json();
  localStorage.setItem("session", JSON.stringify(data)); // Store the full session object
  return data;
};

export const fetchCurrentUser = async (): Promise<User> => {
  const sessionStr = localStorage.getItem("session");
  if (!sessionStr) {
    throw new Error("No session found");
  }
  const session: AuthResponse = JSON.parse(sessionStr);

  const response = await fetch(`${API_BASE_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch current user");
  }
  return response.json();
};

export const fetchJobs = async (): Promise<JobDescription[]> => {
  const sessionStr = localStorage.getItem("session");
  if (!sessionStr) {
    throw new Error("No session found");
  }
  const session: AuthResponse = JSON.parse(sessionStr);

  const response = await fetch(`${API_BASE_URL}/jobs`, {
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch jobs");
  }
  const result = await response.json();
  return result.data;
};

export const createJob = async (jobData: { title: string; description: string; matching_threshold: number }): Promise<JobDescription> => {
  const sessionStr = localStorage.getItem("session");
  if (!sessionStr) {
    throw new Error("No session found");
  }
  const session: AuthResponse = JSON.parse(sessionStr);

  const response = await fetch(`${API_BASE_URL}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(jobData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create job");
  }
  const result = await response.json();
  return result.data;
};

export const uploadJdPdf = async (file: File): Promise<JobDescription> => {
  const sessionStr = localStorage.getItem("session");
  if (!sessionStr) {
    throw new Error("No session found");
  }
  const session: AuthResponse = JSON.parse(sessionStr);

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/jobs/upload-jd`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to upload JD PDF");
  }
  const result = await response.json();
  return result.data;
};

export const updateJob = async (jobId: string, jobData: { title?: string; description?: string; matching_threshold?: number }): Promise<JobDescription> => {
  const sessionStr = localStorage.getItem("session");
  if (!sessionStr) {
    throw new Error("No session found");
  }
  const session: AuthResponse = JSON.parse(sessionStr);

  const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(jobData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update job");
  }
  const result = await response.json();
  return result.data;
};

export const deleteJob = async (jobId: string): Promise<void> => {
  const sessionStr = localStorage.getItem("session");
  if (!sessionStr) {
    throw new Error("No session found");
  }
  const session: AuthResponse = JSON.parse(sessionStr);

  const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to delete job");
  }
};