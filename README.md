# Admin Dashboard

A responsive admin dashboard built with **React**, **React Router** and **Vite**. It reads live data from the [DummyJSON](https://dummyjson.com/docs) API and lets you manage a product catalogue.

**Live site:** https://vaishnavi180306.github.io/brandoptix-project-4/

## Features
- **Dashboard:** key numbers (products, users, orders, revenue), products-by-category chart, low-stock list and largest orders
- **Products:** search, filter by category, sort by any column, pagination and delete with a confirmation dialog
- **Add product:** form with validation, error and success feedback, saved through the API
- **Users:** search, filter by role, sort and pagination
- Loading skeletons, error state with a "Try again" button, empty states and toast messages
- Fully responsive: sidebar becomes a slide-in menu on small screens
- Accessible: labelled form fields, keyboard navigation, focus styles and `aria` attributes on tables and dialogs

## Tech stack
React 19, React Router 7 (HashRouter), Vite, plain CSS, GitHub Actions + GitHub Pages

## Project structure
```
src/
  App.jsx                    routes
  main.jsx                   app entry (HashRouter)
  services/api.js            all API calls in one place
  context/DataContext.jsx    loads products, users and orders once, shares them with all pages
  context/ToastContext.jsx   small success / error messages
  hooks/useTableControls.js  search + sort + pagination for any table
  layout/AdminLayout.jsx     sidebar, top bar and page outlet
  pages/                     Dashboard, Products, AddProduct, Users, NotFound
  components/                DataTable, Pagination, StatCard, BarList, FormField,
                             SearchInput, SelectField, ConfirmDialog, Loader,
                             ErrorMessage, EmptyState, PageHeader, DataGate
  utils/                     formatting helpers and form validation
```

## How it works
1. `DataProvider` fetches products, users and carts in parallel when the app starts.
2. Each page is wrapped in `DataGate`, which shows a loader or an error message with a retry button until the data is ready.
3. `useTableControls` is shared by the Products and Users tables, so search, sorting and pagination are written once.
4. The demo API accepts `POST` and `DELETE` requests but does not store them. After a successful response the app updates its own state so the change is visible during the session. A page refresh resets the data.

## Setup
Requires Node.js 18 or newer.

```bash
git clone https://github.com/Vaishnavi180306/brandoptix-project-4.git
cd brandoptix-project-4
npm install
npm run dev
```

```bash
npm run build     # production build in dist/
npm run preview   # preview the production build
```

## Testing
Automated tests (Vitest + React Testing Library, with a mocked API) cover the dashboard numbers, table search / filter / sort / pagination, delete with confirmation, form validation, a successful and a failed save, the error state with retry, and the 404 page.

```bash
npm test
```

## Deployment
Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the app and publishes it to GitHub Pages.

## Author
Vaishnavi Singh — BrandOptiX Front-End Developer Internship, Project 4 (Final Project)
