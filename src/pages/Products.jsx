import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../context/DataContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useTableControls } from "../hooks/useTableControls.js";
import { deleteProduct } from "../services/api.js";
import { formatCategory, formatPrice } from "../utils/format.js";
import DataGate from "../components/DataGate.jsx";
import PageHeader from "../components/PageHeader.jsx";
import SearchInput from "../components/SearchInput.jsx";
import SelectField from "../components/SelectField.jsx";
import DataTable from "../components/DataTable.jsx";
import Pagination from "../components/Pagination.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

const searchText = (p) => `${p.title} ${p.brand || ""} ${p.category}`;

function StockBadge({ stock }) {
  if (stock === 0) return <span className="badge badge-red">Out of stock</span>;
  if (stock < 10) return <span className="badge badge-amber">Low: {stock}</span>;
  return <span>{stock}</span>;
}

function ProductsContent() {
  const { products, removeProduct } = useData();
  const { showToast } = useToast();
  const [category, setCategory] = useState("all");
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const columns = useMemo(
    () => [
      {
        key: "title",
        header: "Product",
        sortValue: (p) => p.title.toLowerCase(),
        render: (p) => (
          <div className="cell-product">
            <img src={p.thumbnail} alt="" width="40" height="40" loading="lazy" />
            <div>
              <strong>{p.title}</strong>
              <span className="muted">{p.brand || "No brand"}</span>
            </div>
          </div>
        ),
      },
      { key: "category", header: "Category", sortValue: (p) => p.category, render: (p) => formatCategory(p.category) },
      { key: "price", header: "Price", sortValue: (p) => p.price, render: (p) => formatPrice(p.price) },
      { key: "stock", header: "Stock", sortValue: (p) => p.stock, render: (p) => <StockBadge stock={p.stock} /> },
      { key: "rating", header: "Rating", sortValue: (p) => p.rating, render: (p) => `★ ${p.rating.toFixed(1)}` },
      {
        key: "actions",
        header: "Actions",
        render: (p) => (
          <button type="button" className="btn-danger-outline" onClick={() => setTarget(p)} aria-label={`Delete ${p.title}`}>
            Delete
          </button>
        ),
      },
    ],
    []
  );

  const categoryOptions = useMemo(() => {
    const slugs = [...new Set(products.map((p) => p.category))].sort();
    return [{ value: "all", label: "All categories" }, ...slugs.map((s) => ({ value: s, label: formatCategory(s) }))];
  }, [products]);

  const rows = useMemo(
    () => (category === "all" ? products : products.filter((p) => p.category === category)),
    [products, category]
  );

  const table = useTableControls(rows, columns, { searchText, pageSize: 10 });

  async function confirmDelete() {
    setDeleting(true);
    try {
      // Products created in this session only exist locally, so there is nothing to delete on the server
      if (!target.isLocal) await deleteProduct(target.id);
      removeProduct(target.id);
      showToast(`"${target.title}" was deleted.`);
      setTarget(null);
    } catch (err) {
      showToast(`Could not delete the product. ${err.message}`, "error");
    } finally {
      setDeleting(false);
    }
  }

  function resetFilters() {
    table.setQuery("");
    setCategory("all");
  }

  return (
    <>
      <section className="controls" aria-label="Search and filters">
        <SearchInput
          id="product-search"
          label="Search products"
          value={table.query}
          onChange={table.setQuery}
          placeholder="Search by name, brand or category"
        />
        <SelectField
          id="product-category"
          label="Category"
          value={category}
          options={categoryOptions}
          onChange={(value) => {
            setCategory(value);
            table.setPage(1);
          }}
        />
      </section>

      {table.totalItems === 0 ? (
        <EmptyState
          title="No products found"
          message="Try a different search term or category."
          action={
            <button type="button" className="btn" onClick={resetFilters}>
              Clear filters
            </button>
          }
        />
      ) : (
        <>
          <DataTable
            caption="Products"
            columns={columns}
            rows={table.pageRows}
            rowKey={(p) => p.id}
            sort={table.sort}
            onSort={table.toggleSort}
          />
          <Pagination
            page={table.page}
            totalPages={table.totalPages}
            totalItems={table.totalItems}
            pageSize={table.pageSize}
            onChange={table.setPage}
          />
        </>
      )}

      {target && (
        <ConfirmDialog
          title="Delete this product?"
          message={`"${target.title}" will be removed from the list. This cannot be undone.`}
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setTarget(null)}
        />
      )}
    </>
  );
}

export default function Products() {
  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Search, sort and manage your catalogue."
        actions={
          <Link to="/products/new" className="btn">
            Add product
          </Link>
        }
      />
      <DataGate>
        <ProductsContent />
      </DataGate>
    </>
  );
}
