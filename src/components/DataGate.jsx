import { useData } from "../context/DataContext.jsx";
import Loader from "./Loader.jsx";
import ErrorMessage from "./ErrorMessage.jsx";

// Shows a loading or error state until the data is ready, then renders the page.
export default function DataGate({ children }) {
  const { status, error, retry } = useData();
  if (status === "loading") return <Loader />;
  if (status === "error") return <ErrorMessage message={error} onRetry={retry} />;
  return children;
}
