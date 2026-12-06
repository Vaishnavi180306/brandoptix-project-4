import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

const product = (id, title, category, price, stock, rating = 4) => ({
  id, title, category, price, stock, rating, brand: "B" + id, thumbnail: `t${id}.png`, description: "desc",
});
const products = [
  product(1, "Red Lipstick", "beauty", 10, 0),
  product(2, "Laptop Pro", "laptops", 900, 5, 4.8),
  product(3, "Gaming Laptop", "laptops", 1200, 40, 4.1),
  ...Array.from({ length: 14 }, (_, i) => product(10 + i, "Item " + String(i).padStart(2, "0"), "groceries", 2 + i, 50)),
];
const users = [
  { id: 1, firstName: "Ada", lastName: "Lovelace", email: "ada@x.com", username: "ada", role: "admin", age: 36, gender: "female", image: "a.png" },
  { id: 2, firstName: "Bob", lastName: "Stone", email: "bob@x.com", username: "bob", role: "user", age: 30, gender: "male", image: "b.png" },
];
const carts = [
  { id: 1, userId: 1, discountedTotal: 1000.5, total: 1100, totalQuantity: 3, totalProducts: 2 },
  { id: 2, userId: 2, discountedTotal: 200, total: 210, totalQuantity: 1, totalProducts: 1 },
];

let calls;
function mockApi({ failFirst = false, failDelete = false, failAdd = false } = {}) {
  calls = [];
  let first = true;
  global.fetch = vi.fn((url, opts = {}) => {
    calls.push([opts.method || "GET", url]);
    if (failFirst && first && opts.method === undefined) { first = false; return Promise.reject(new TypeError("x")); }
    const ok = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
    if (url.includes("/products/add")) return failAdd ? Promise.resolve({ ok: false, status: 500 }) : ok({ id: 195 });
    if (opts.method === "DELETE") return failDelete ? Promise.resolve({ ok: false, status: 500 }) : ok({ isDeleted: true });
    if (url.includes("/products")) return ok({ products });
    if (url.includes("/users")) return ok({ users });
    if (url.includes("/carts")) return ok({ carts });
    return Promise.reject(new Error("unexpected " + url));
  });
}
const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
});

test("dashboard shows stats, categories, low stock and largest orders", async () => {
  mockApi(); renderAt("/");
  expect(screen.getByText("Loading data…")).toBeTruthy();
  await screen.findByText("17");                         // products
  expect(screen.getByText("$1,201")).toBeTruthy();       // revenue rounded
  expect(screen.getByText("Order #1", { exact: false })).toBeTruthy();
  expect(screen.getByText(/Ada Lovelace/)).toBeTruthy();
  expect(screen.getByText("Out of stock")).toBeTruthy(); // lipstick low stock
  expect(screen.getByText("5 left")).toBeTruthy();
});

test("products: pagination, search, category filter, sort, empty state", async () => {
  mockApi(); const user = userEvent.setup(); renderAt("/products");
  await screen.findByText("Showing 1–10 of 17");
  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("Showing 11–17 of 17");
  await user.type(screen.getByLabelText("Search products"), "laptop");
  await screen.findByText("Showing 1–2 of 2");          // search resets page to 1
  await user.clear(screen.getByLabelText("Search products"));
  await user.selectOptions(screen.getByLabelText("Category"), "beauty");
  await screen.findByText("Showing 1–1 of 1");
  await user.selectOptions(screen.getByLabelText("Category"), "all");
  await user.click(screen.getByRole("button", { name: /^Price/ }));
  await user.click(screen.getByRole("button", { name: /^Price/ }));  // descending
  const firstRow = screen.getAllByRole("row")[1];
  expect(within(firstRow).getByText("Gaming Laptop")).toBeTruthy();
  expect(screen.getByRole("columnheader", { name: /Price/ }).getAttribute("aria-sort")).toBe("descending");
  await user.type(screen.getByLabelText("Search products"), "zzzz");
  await screen.findByText("No products found");
  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  await screen.findByText("Showing 1–10 of 17");
});

test("products: delete with confirmation calls API and removes row", async () => {
  mockApi(); const user = userEvent.setup(); renderAt("/products");
  await screen.findByText("Showing 1–10 of 17");
  await user.click(screen.getByRole("button", { name: "Delete Red Lipstick" }));
  const dlg = await screen.findByRole("dialog", { hidden: true });
  await user.click(within(dlg).getByRole("button", { name: "Delete", hidden: true }));
  await screen.findByText("Showing 1–10 of 16");
  expect(calls.some(([m, u]) => m === "DELETE" && u.endsWith("/products/1"))).toBe(true);
  expect(screen.getByText(/was deleted/)).toBeTruthy();
});

test("products: delete failure shows error and keeps the row", async () => {
  mockApi({ failDelete: true }); const user = userEvent.setup(); renderAt("/products");
  await screen.findByText("Showing 1–10 of 17");
  await user.click(screen.getByRole("button", { name: "Delete Red Lipstick" }));
  const dlg = await screen.findByRole("dialog", { hidden: true });
  await user.click(within(dlg).getByRole("button", { name: "Delete", hidden: true }));
  await screen.findByText(/Could not delete the product/);
  expect(screen.getByText("Showing 1–10 of 17")).toBeTruthy();
});

test("add product: validation messages, then success adds to list", async () => {
  mockApi(); const user = userEvent.setup(); renderAt("/products/new");
  await screen.findByLabelText("Product name");
  await user.click(screen.getByRole("button", { name: "Save product" }));
  expect(screen.getByText("Enter a product name with at least 3 characters.")).toBeTruthy();
  expect(screen.getByText("Choose a category.")).toBeTruthy();
  expect(screen.getByText("Enter a price greater than 0.")).toBeTruthy();
  expect(screen.getByText("Enter a whole number, 0 or more.")).toBeTruthy();
  expect(document.activeElement.id).toBe("title");
  expect(calls.some(([m]) => m === "POST")).toBe(false);
  await user.type(screen.getByLabelText("Product name"), "Desk Lamp");
  await user.selectOptions(screen.getByLabelText("Category"), "laptops");
  await user.type(screen.getByLabelText("Price (USD)"), "25.5");
  await user.type(screen.getByLabelText("Stock (units)"), "12");
  await user.type(screen.getByLabelText("Description"), "A bright and slim desk lamp.");
  await user.click(screen.getByRole("button", { name: "Save product" }));
  await screen.findByText(/was added to your products/);
  expect(calls.some(([m, u]) => m === "POST" && u.endsWith("/products/add"))).toBe(true);
  await screen.findByText("Desk Lamp");
  await screen.findByText("Showing 1–10 of 18");
  // local product can be deleted without calling the server
  const before = calls.filter(([m]) => m === "DELETE").length;
  await user.click(screen.getByRole("button", { name: "Delete Desk Lamp" }));
  const dlg = await screen.findByRole("dialog", { hidden: true });
  await user.click(within(dlg).getByRole("button", { name: "Delete", hidden: true }));
  await screen.findByText("Showing 1–10 of 17");
  expect(calls.filter(([m]) => m === "DELETE").length).toBe(before);
});

test("add product: server failure shows error and keeps the form", async () => {
  mockApi({ failAdd: true }); const user = userEvent.setup(); renderAt("/products/new");
  await screen.findByLabelText("Product name");
  await user.type(screen.getByLabelText("Product name"), "Desk Lamp");
  await user.selectOptions(screen.getByLabelText("Category"), "laptops");
  await user.type(screen.getByLabelText("Price (USD)"), "25");
  await user.type(screen.getByLabelText("Stock (units)"), "3");
  await user.type(screen.getByLabelText("Description"), "A bright and slim desk lamp.");
  await user.click(screen.getByRole("button", { name: "Save product" }));
  await screen.findByText(/Could not save the product/);
  expect(screen.getByLabelText("Product name").value).toBe("Desk Lamp");
  expect(screen.getByRole("button", { name: "Save product" }).disabled).toBe(false);
});

test("users: list, search and role filter", async () => {
  mockApi(); const user = userEvent.setup(); renderAt("/users");
  await screen.findByText("Showing 1–2 of 2");
  await user.type(screen.getByLabelText("Search users"), "bob");
  await screen.findByText("Showing 1–1 of 1");
  await user.clear(screen.getByLabelText("Search users"));
  await user.selectOptions(screen.getByLabelText("Role"), "admin");
  await screen.findByText("Showing 1–1 of 1");
  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
});

test("error state with retry, and unknown route", async () => {
  mockApi({ failFirst: true }); const user = userEvent.setup(); renderAt("/");
  await screen.findByText("Could not load data");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await screen.findByText("17");
});
test("not found page", async () => {
  mockApi(); renderAt("/nope");
  await screen.findByText("Page not found");
});
