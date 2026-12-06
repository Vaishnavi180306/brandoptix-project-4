export function validateProduct(values) {
  const errors = {};
  if (values.title.trim().length < 3) errors.title = "Enter a product name with at least 3 characters.";
  if (!values.category) errors.category = "Choose a category.";
  if (values.price === "" || Number.isNaN(Number(values.price)) || Number(values.price) <= 0) {
    errors.price = "Enter a price greater than 0.";
  }
  if (values.stock === "" || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
    errors.stock = "Enter a whole number, 0 or more.";
  }
  if (values.description.trim().length < 10) errors.description = "Describe the product in at least 10 characters.";
  return errors;
}
