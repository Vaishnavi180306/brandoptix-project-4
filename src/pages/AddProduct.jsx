import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../context/DataContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { createProduct } from "../services/api.js";
import { PLACEHOLDER_IMAGE, formatCategory } from "../utils/format.js";
import { validateProduct } from "../utils/validation.js";
import DataGate from "../components/DataGate.jsx";
import PageHeader from "../components/PageHeader.jsx";
import FormField from "../components/FormField.jsx";

const EMPTY_FORM = { title: "", brand: "", category: "", price: "", stock: "", description: "" };

function AddProductForm() {
  const { products, addProduct } = useData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const errors = validateProduct(values);
  const showError = (name) => (touched[name] || submitted) && errors[name];

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleBlur(event) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  function inputProps(name) {
    return {
      id: name,
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      "aria-invalid": showError(name) ? "true" : undefined,
      "aria-describedby": showError(name) ? `${name}-error` : undefined,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setSubmitError("");

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await createProduct({
        title: values.title.trim(),
        brand: values.brand.trim(),
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        description: values.description.trim(),
      });
      // The demo API only pretends to save, so we add the product to local state too
      const nextId = products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
      addProduct({
        id: nextId,
        title: values.title.trim(),
        brand: values.brand.trim(),
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        description: values.description.trim(),
        rating: 0,
        thumbnail: PLACEHOLDER_IMAGE,
        isLocal: true,
      });
      showToast(`"${values.title.trim()}" was added to your products.`);
      navigate("/products");
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {submitError && (
        <div className="alert alert-error" role="alert">
          Could not save the product. {submitError}
        </div>
      )}

      <FormField id="title" label="Product name" error={showError("title")}>
        <input type="text" maxLength={80} placeholder="e.g. Wireless Headphones" {...inputProps("title")} />
      </FormField>

      <div className="form-row">
        <FormField id="brand" label="Brand (optional)">
          <input type="text" maxLength={50} placeholder="e.g. Sonic" {...inputProps("brand")} />
        </FormField>
        <FormField id="category" label="Category" error={showError("category")}>
          <select {...inputProps("category")}>
            <option value="">Select a category</option>
            {categories.map((slug) => (
              <option key={slug} value={slug}>
                {formatCategory(slug)}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="form-row">
        <FormField id="price" label="Price (USD)" error={showError("price")}>
          <input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" {...inputProps("price")} />
        </FormField>
        <FormField id="stock" label="Stock (units)" error={showError("stock")}>
          <input type="number" min="0" step="1" inputMode="numeric" placeholder="0" {...inputProps("stock")} />
        </FormField>
      </div>

      <FormField id="description" label="Description" error={showError("description")} hint="At least 10 characters.">
        <textarea rows={4} maxLength={400} placeholder="What makes this product useful?" {...inputProps("description")} />
      </FormField>

      <div className="form-actions">
        <button type="button" className="btn-outline" onClick={() => navigate("/products")} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Saving…" : "Save product"}
        </button>
      </div>
    </form>
  );
}

export default function AddProduct() {
  return (
    <>
      <PageHeader title="Add product" subtitle="Fill in the details and save." />
      <DataGate>
        <AddProductForm />
      </DataGate>
    </>
  );
}
