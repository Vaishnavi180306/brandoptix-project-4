import { useMemo, useState } from "react";
import { useData } from "../context/DataContext.jsx";
import { useTableControls } from "../hooks/useTableControls.js";
import DataGate from "../components/DataGate.jsx";
import PageHeader from "../components/PageHeader.jsx";
import SearchInput from "../components/SearchInput.jsx";
import SelectField from "../components/SelectField.jsx";
import DataTable from "../components/DataTable.jsx";
import Pagination from "../components/Pagination.jsx";
import EmptyState from "../components/EmptyState.jsx";

const searchText = (u) => `${u.firstName} ${u.lastName} ${u.email} ${u.username}`;
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const columns = [
  {
    key: "name",
    header: "User",
    sortValue: (u) => `${u.firstName} ${u.lastName}`.toLowerCase(),
    render: (u) => (
      <div className="cell-product">
        <img src={u.image} alt="" width="40" height="40" loading="lazy" className="avatar" />
        <div>
          <strong>
            {u.firstName} {u.lastName}
          </strong>
          <span className="muted">@{u.username}</span>
        </div>
      </div>
    ),
  },
  { key: "email", header: "Email", sortValue: (u) => u.email.toLowerCase(), render: (u) => u.email },
  {
    key: "role",
    header: "Role",
    sortValue: (u) => u.role,
    render: (u) => <span className={`badge badge-role-${u.role}`}>{capitalize(u.role)}</span>,
  },
  { key: "age", header: "Age", sortValue: (u) => u.age, render: (u) => u.age },
  { key: "gender", header: "Gender", sortValue: (u) => u.gender, render: (u) => capitalize(u.gender) },
];

function UsersContent() {
  const { users } = useData();
  const [role, setRole] = useState("all");

  const roleOptions = useMemo(() => {
    const roles = [...new Set(users.map((u) => u.role))].sort();
    return [{ value: "all", label: "All roles" }, ...roles.map((r) => ({ value: r, label: capitalize(r) }))];
  }, [users]);

  const rows = useMemo(() => (role === "all" ? users : users.filter((u) => u.role === role)), [users, role]);
  const table = useTableControls(rows, columns, { searchText, pageSize: 10 });

  return (
    <>
      <section className="controls" aria-label="Search and filters">
        <SearchInput
          id="user-search"
          label="Search users"
          value={table.query}
          onChange={table.setQuery}
          placeholder="Search by name, email or username"
        />
        <SelectField
          id="user-role"
          label="Role"
          value={role}
          options={roleOptions}
          onChange={(value) => {
            setRole(value);
            table.setPage(1);
          }}
        />
      </section>

      {table.totalItems === 0 ? (
        <EmptyState title="No users found" message="Try a different search term or role." />
      ) : (
        <>
          <DataTable
            caption="Users"
            columns={columns}
            rows={table.pageRows}
            rowKey={(u) => u.id}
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
    </>
  );
}

export default function Users() {
  return (
    <>
      <PageHeader title="Users" subtitle="Everyone with an account." />
      <DataGate>
        <UsersContent />
      </DataGate>
    </>
  );
}
