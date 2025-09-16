import Swal from "sweetalert2";

// Success alerts
export const showSuccess = (title, text = "") => {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonColor: "#10B981",
    confirmButtonText: "OK",
    timer: 3000,
    timerProgressBar: true,
  });
};

// Error alerts
export const showError = (title, text = "") => {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonColor: "#EF4444",
    confirmButtonText: "OK",
  });
};

// Warning alerts
export const showWarning = (title, text = "") => {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    confirmButtonColor: "#F59E0B",
    confirmButtonText: "OK",
  });
};

// Info alerts
export const showInfo = (title, text = "") => {
  return Swal.fire({
    icon: "info",
    title,
    text,
    confirmButtonColor: "#3B82F6",
    confirmButtonText: "OK",
  });
};

// Confirmation dialogs
export const showConfirm = (
  title,
  text = "",
  confirmButtonText = "Yes",
  cancelButtonText = "No"
) => {
  return Swal.fire({
    icon: "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonColor: "#10B981",
    cancelButtonColor: "#6B7280",
    confirmButtonText,
    cancelButtonText,
  });
};

// Delete confirmation
export const showDeleteConfirm = (
  title = "Are you sure?",
  text = "This action cannot be undone."
) => {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonColor: "#EF4444",
    cancelButtonColor: "#6B7280",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  });
};

// Loading state
export const showLoading = (title = "Loading...") => {
  return Swal.fire({
    title,
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

// Close loading
export const closeLoading = () => {
  Swal.close();
};

// Form validation error
export const showValidationError = (errors) => {
  const errorMessages = Object.values(errors).filter(Boolean).join("\n");
  return Swal.fire({
    icon: "error",
    title: "Validation Error",
    text: errorMessages,
    confirmButtonColor: "#EF4444",
    confirmButtonText: "OK",
  });
};

// Custom alert with custom styling
export const showCustomAlert = (options) => {
  return Swal.fire({
    confirmButtonColor: "#10B981",
    cancelButtonColor: "#6B7280",
    ...options,
  });
};

// Toast-style notification
export const showToast = (title, icon = "success") => {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener("mouseenter", Swal.stopTimer);
      toast.addEventListener("mouseleave", Swal.resumeTimer);
    },
  });

  return Toast.fire({
    icon,
    title,
  });
};
