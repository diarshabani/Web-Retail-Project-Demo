const API_BASE = "/api";

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err: any = new Error(body.error || `Request failed: ${res.status}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// --- Types ---

export interface InventoryImage {
  id: number;
  url: string;
  position: number;
}

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  description: string;
  category: "TOPS" | "BOTTOMS" | "SHOES" | "HATS";
  priceCents: number;
  currencyCode: string;
  images: InventoryImage[];
}

export interface InventoryItemPayload {
  name: string;
  description: string;
  category: "TOPS" | "BOTTOMS" | "SHOES" | "HATS";
  priceCents: number;
  currencyCode: string;
}

// --- Inventory ---

export function fetchInventory(): Promise<InventoryItem[]> {
  return request<InventoryItem[]>("/admin/inventory");
}

export function fetchInventoryItem(id: number): Promise<InventoryItem> {
  return request<InventoryItem>(`/admin/inventory/${id}`);
}

export function createInventoryItem(
  item: InventoryItemPayload,
  images?: File[]
): Promise<InventoryItem> {
  const formData = new FormData();
  formData.append("item", new Blob([JSON.stringify(item)], { type: "application/json" }));
  if (images) {
    images.forEach((file) => formData.append("images", file));
  }
  return request<InventoryItem>("/admin/inventory", {
    method: "POST",
    body: formData,
  });
}

export function updateInventoryItem(
  id: number,
  item: InventoryItemPayload,
  images?: File[]
): Promise<InventoryItem> {
  const formData = new FormData();
  formData.append("item", new Blob([JSON.stringify(item)], { type: "application/json" }));
  if (images) {
    images.forEach((file) => formData.append("images", file));
  }
  return request<InventoryItem>(`/admin/inventory/${id}`, {
    method: "PUT",
    body: formData,
  });
}

export function deleteInventoryItem(id: number): Promise<void> {
  return request<void>(`/admin/inventory/${id}`, { method: "DELETE" });
}

export function deleteInventoryImage(itemId: number, imageId: number): Promise<void> {
  return request<void>(`/admin/inventory/${itemId}/images/${imageId}`, { method: "DELETE" });
}
