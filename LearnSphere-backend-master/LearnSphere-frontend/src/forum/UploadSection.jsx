import React, { useRef } from "react";
import { toast } from "react-toastify";
import { ImageIcon, FileTextIcon, LinkIcon, X } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

const UploadSection = ({ uploadData, setUploadData }) => {
  const imageInput = useRef();
  const pdfInput = useRef();

  const handleChange = () => {
    const imageFile = imageInput.current.files[0];
    const pdfFile = pdfInput.current.files[0];

    const data = { ...uploadData };

    if (imageFile) {
      if (!imageFile.type.startsWith("image/")) {
        toast.error("❌ Invalid image file format.");
        return;
      } else if (imageFile.size > 5 * 1024 * 1024) {
        toast.error("❌ Image file too large (max 5MB).");
        return;
      } else {
        data.image = URL.createObjectURL(imageFile);
        data.imageFile = imageFile; // Store file reference for backend
        toast.success("✅ Image uploaded!");
      }
    }

    if (pdfFile) {
      if (pdfFile.type !== "application/pdf") {
        toast.error("❌ Only PDF files allowed.");
        return;
      } else if (pdfFile.size > 5 * 1024 * 1024) {
        toast.error("❌ PDF too large (max 5MB).");
        return;
      } else {
        data.pdf = URL.createObjectURL(pdfFile);
        data.pdfFile = pdfFile; // Store file reference for backend
        toast.success("✅ PDF uploaded!");
      }
    }

    setUploadData(data);
  };

  const removeFile = (type) => {
    const data = { ...uploadData };
    if (type === 'image') {
      delete data.image;
      delete data.imageFile;
      if (imageInput.current) {
        imageInput.current.value = '';
      }
    } else if (type === 'pdf') {
      delete data.pdf;
      delete data.pdfFile;
      if (pdfInput.current) {
        pdfInput.current.value = '';
      }
    }
    setUploadData(data);
    toast.info(`🗑️ ${type.toUpperCase()} removed`);
  };

  const clearLink = () => {
    const data = { ...uploadData };
    delete data.link;
    setUploadData(data);
    toast.info("🗑️ Link removed");
  };

  return (
    <div className="flex overflow-x-auto gap-4 mt-4 h-[280px]">
      {/* Image Upload */}
      <div className="min-w-[260px] bg-white p-4 rounded shadow-sm flex flex-col">
        <label className="flex items-center gap-2 text-sm font-semibold text-[#333A2F] mb-1">
          <ImageIcon className="w-4 h-4" /> Attach Image
        </label>
        <input
          ref={imageInput}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="block w-full border border-gray-300 rounded px-3 py-2 focus:outline-[#333A2F]"
        />
        {uploadData.image && (
          <div className="relative mt-2">
            <img
              src={uploadData.image}
              alt="Preview"
              className="h-36 w-full object-cover rounded shadow"
            />
            <button
              onClick={() => removeFile('image')}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* PDF Upload */}
      <div className="min-w-[260px] bg-white p-4 rounded shadow-sm flex flex-col">
        <label className="flex items-center gap-2 text-sm font-semibold text-[#333A2F] mb-1">
          <FileTextIcon className="w-4 h-4" /> Attach PDF
        </label>
        <input
          ref={pdfInput}
          type="file"
          accept="application/pdf"
          onChange={handleChange}
          className="block w-full border border-gray-300 rounded px-3 py-2 focus:outline-[#333A2F]"
        />
        {uploadData.pdf && (
          <div className="mt-2">
            <a
              href={uploadData.pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline block mb-1"
            >
              📄 View Uploaded PDF
            </a>
            <button
              onClick={() => removeFile('pdf')}
              className="text-red-500 text-sm hover:text-red-700"
            >
              Remove PDF
            </button>
          </div>
        )}
      </div>

      {/* Reference Link */}
      <div className="min-w-[260px] bg-white p-4 rounded shadow-sm flex flex-col">
        <label className="flex items-center gap-2 text-sm font-semibold text-[#333A2F] mb-1">
          <LinkIcon className="w-4 h-4" /> Reference Link
        </label>
        <input
          type="url"
          value={uploadData.link || ""}
          onChange={(e) =>
            setUploadData((prev) => ({ ...prev, link: e.target.value }))
          }
          placeholder="https://example.com"
          className="block w-full border border-gray-300 rounded px-3 py-2 focus:outline-[#333A2F]"
        />
        {uploadData.link && (
          <div className="mt-2">
            <a
              href={uploadData.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 underline block break-all mb-1"
            >
              {uploadData.link}
            </a>
            <button
              onClick={clearLink}
              className="text-red-500 text-sm hover:text-red-700"
            >
              Remove Link
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadSection;
