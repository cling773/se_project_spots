export function withSaving(button, savingText = "Saving...") {
  if (!button) return () => {};
  const original = button.textContent;
  button.textContent = savingText;
  button.disabled = true;
  return () => {
    button.textContent = original;
    button.disabled = false;
  };
}

export function withDeleting(button, deletingText = "Deleting...") {
  return withSaving(button, deletingText);
}
