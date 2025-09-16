// Cloudinary configuration
const CLOUDINARY_CONFIG = {
  cloudName: "dflxgofhk",
  apiKey: "475563572521613",
  uploadPreset: "learnsphere_unsigned", // Updated to your unsigned upload preset  // Note: API secret should not be exposed in frontend code
  // This should be handled on the backend
};

// Function to update upload preset (call this to change the preset)
export const updateUploadPreset = (newPreset) => {
  CLOUDINARY_CONFIG.uploadPreset = newPreset;
};

// Function to get current configuration
export const getCloudinaryConfig = () => {
  return { ...CLOUDINARY_CONFIG };
};

// Function to upload image to Cloudinary
export const uploadImageToCloudinary = async (file) => {
  try {
    // Create FormData
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
    formData.append("cloud_name", CLOUDINARY_CONFIG.cloudName);

    // Upload to Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Cloudinary upload failed:", response.status, errorData);
      throw new Error(`Upload failed: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    return {
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
      width: data.width,
      height: data.height,
      format: data.format,
      size: data.bytes,
    };
  } catch (error) {
    console.error("Error uploading image to Cloudinary:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Function to upload video to Cloudinary
export const uploadVideoToCloudinary = async (file) => {
  try {
    // Create FormData
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
    formData.append("cloud_name", CLOUDINARY_CONFIG.cloudName);
    formData.append("resource_type", "video");

    // Upload to Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/video/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error(
        "Cloudinary video upload failed:",
        response.status,
        errorData
      );
      throw new Error(`Video upload failed: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    return {
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
      duration: data.duration,
      format: data.format,
      size: data.bytes,
      width: data.width,
      height: data.height,
    };
  } catch (error) {
    console.error("Error uploading video to Cloudinary:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Function to upload PDF or other documents to Cloudinary
export const uploadDocumentToCloudinary = async (file) => {
  try {
    // Create FormData
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
    formData.append("cloud_name", CLOUDINARY_CONFIG.cloudName);
    formData.append("resource_type", "raw");

    // Upload to Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/raw/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error(
        "Cloudinary document upload failed:",
        response.status,
        errorData
      );
      throw new Error(
        `Document upload failed: ${response.status} - ${errorData}`
      );
    }

    const data = await response.json();
    return {
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
      format: data.format,
      size: data.bytes,
    };
  } catch (error) {
    console.error("Error uploading document to Cloudinary:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Function to delete file from Cloudinary (if needed)
export const deleteFromCloudinary = async (
  publicId,
  resourceType = "image"
) => {
  try {
    // Note: This requires backend implementation as it needs the API secret
    // For now, we'll just return a success response

    return { success: true };
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
    return { success: false, error: error.message };
  }
};

// Helper function to get file type
export const getFileType = (file) => {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type === "application/pdf") return "pdf";
  return "document";
};

// Helper function to validate file size (in MB)
export const validateFileSize = (file, maxSizeMB = 600) => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File size must be less than ${maxSizeMB}MB. Current size: ${(
        file.size /
        (1024 * 1024)
      ).toFixed(2)}MB`,
    };
  }
  return { valid: true };
};

// Helper function to validate file type
export const validateFileType = (file, allowedTypes) => {
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${
        file.type
      } is not allowed. Allowed types: ${allowedTypes.join(", ")}`,
    };
  }
  return { valid: true };
};
