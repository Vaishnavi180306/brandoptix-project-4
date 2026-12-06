import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useData } from "../context/DataContext.jsx";
import { formatCategory, formatNumber, formatPrice } from "../utils/format.js";
import DataGate from "../components/DataGate.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import BarList from "../components/BarList.jsx";

function DashboardContent() {
  const { products, users, carts } = useData();

  const revenue = useMemo(() => carts.reduce((sum, cart) => sum + cart.discountedTotal, 0), [carts]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([slug, value]) => ({ label: formatCategory(slug), value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [products]);

  const lowStock = useMemo(
    () =>
      products
        .filter((p) => p.stock < 10)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 6),
    [products]
  );

  const largestOrders = useMemo(() => {
    const names = new Map(users.map((u) => [u.id, `${u.firstName} ${u.lastName}`]));
    return [...carts]
      .sort((a, b) => b.discountedTotal - a.discountedTotal)
      .slice(0, 5)
      .map((cart) => ({ ...cart, customer: names.get(cart.userId) || `User #${cart.userId}` }));
  }, [carts, users]);

  return (
    <>
      <section className="stats-grid" aria-label="Key numbers">
        <StatCard label="Products" value={formatNumber(products.length)} note="In the catalogue" />
        <StatCard label="Users" value={formatNumber(users.length)} note="Registered accounts" />
        <StatCard label="Orders" value={formatNumber(carts.length)} note="Placed so far" />
        <StatCard label="Revenue" value={formatPrice(revenue, 0)} note="After discounts" />
      </section>

      <div className="panel-grid">
        <section className="panel" aria-labelledby="cat-title">
          <h2 id="cat-title">Products by category</h2>
          <p className="panel-note">Top {categoryCounts.length} categories by number of products</p>
          <BarList items={categoryCounts} />
        </section>

        <section className="panel" aria-labelledby="stock-title">
          <h2 id="stock-title">Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="panel-note">Every product has 10 or more units in stock.</p>
          ) : (
            <ul className="simple-list">
              {lowStock.map((p) => (
                <li key={p.id}>
                  <span>{p.title}</span>
                  <span className={p.stock === 0 ? "badge badge-red" : "badge badge-amber"}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/products" className="panel-link">
            Manage products
          </Link>
        </section>

        <section className="panel panel-wide" aria-labelledby="orders-title">
          <h2 id="orders-title">Largest orders</h2>
          <ul className="simple-list">
            {largestOrders.map((order) => (
              <li key={order.id}>
                <span>
                  <strong>Order #{order.id}</strong> · {order.customer}
                  <span className="muted"> · {order.totalQuantity} items</span>
                </span>
                <strong>{formatPrice(order.discountedTotal)}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export default function Dashboard() {
  return (
    <>
      <PageHeader title="Dashboard" subtitle="A quick look at your store." />
      <DataGate>
        <DashboardContent />
      </DataGate>
    </>
  );
}
