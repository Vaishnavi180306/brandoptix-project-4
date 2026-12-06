const BASE_URL = "https://dummyjson.com";

// One place for all network calls, with friendly error messages
async function request(path, options) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error("We could not reach the server. Check your internet connection.");
  }
  if (!response.ok) {
    throw new Error(`The server responded with status ${response.status}.`);
  }
  return response.json();
}

export async function getDashboardData() {
  const [products, users, carts] = await Promise.all([
    request("/products?limit=0"),
    request("/users?limit=0&select=firstName,lastName,email,username,role,age,gender,image"),
    request("/carts?limit=0"),
  ]);
  return { products: products.products, users: users.users, carts: carts.carts };
}

export function createProduct(payload) {
  return request("/products/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, { method: "DELETE" });
}
