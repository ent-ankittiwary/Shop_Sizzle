
"use client";

import { useState } from "react";
import { upload } from "@imagekit/next";
import { Image } from "@imagekit/next";

const ImageUpload = ({ onUploadComplete }) => {
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [fileId, setFileId] = useState("");
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Get secure authentication from our Next.js backend
  const authenticator = async () => {
    const response = await fetch("/api/imagekit/auth");

    if (!response.ok) {
      throw new Error("ImageKit authentication failed");
    }

    return response.json();
  };

  // Handle image upload
  const handleUpload = async () => {
    if (!file) {
      setError("Please select an image");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB");
      return;
    }

    setLoading(true);
    setError("");
    setProgress(0);

    try {
      // 1. Get authentication parameters
      const authParams = await authenticator();

      // 2. Upload directly to ImageKit
      const result = await upload({
        ...authParams,
        file,
        fileName: file.name,
        folder: "/products",
        useUniqueFileName: true,

        // Track upload progress
        onProgress: (event) => {
          const percentage =
            (event.loaded / event.total) * 100;

          setProgress(Math.round(percentage));
        },
      });

      // 3. Store uploaded image information
      setImageUrl(result.url);
      setFileId(result.fileId);

      // 4. Send image information to parent component
      onUploadComplete?.({
        url: result.url,
        fileId: result.fileId,
      });

      console.log("ImageKit Upload Successful:", result);

    } catch (error) {
      console.error("ImageKit Upload Error:", error);

      setError(
        error.message || "Image upload failed"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-4 rounded-xl border p-5">

      <h2 className="text-lg font-semibold">
        Upload Product Image
      </h2>

      {/* File Selection */}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          setFile(e.target.files?.[0] || null);
          setImageUrl("");
          setFileId("");
          setError("");
          setProgress(0);
        }}
        className="w-full rounded-lg border p-2"
      />

      {/* Upload Button */}
      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || loading}
        className="w-full rounded-lg bg-indigo-600 py-2 text-white disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Image"}
      </button>

      {/* Upload Progress */}
      {loading && (
        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-center text-sm">
            {progress}% uploaded
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}

      {/* Uploaded Image Preview */}
      {imageUrl && (
        <div className="space-y-3">

          <p className="font-medium text-green-600">
            Image uploaded successfully!
          </p>

          <Image
            urlEndpoint={
              process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
            }
            src={imageUrl}
            alt="Product image"
            width={500}
            height={500}
            transformation={[
              {
                width: 500,
                height: 500,
                quality: 80,
              },
            ]}
            className="h-64 w-full rounded-lg object-contain"
          />

          <p className="break-all text-xs text-gray-500">
            {imageUrl}
          </p>

          <p className="text-xs text-gray-500">
            File ID: {fileId}
          </p>

        </div>
      )}

    </div>
  );
};

export default ImageUpload;
