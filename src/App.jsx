import { useState } from "react";
import axios from "axios";

function App() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setResult("");
    }
  };

  const analyzeImage = async () => {
    if (!imageFile) return alert("Please upload an image first.");
    setLoading(true);

    try {
      // Read the uploaded image as a binary blob
      const imageBlob = await imageFile.arrayBuffer();

      const response = await axios.post(
        "https://api-inference.huggingface.co/models/google/vit-base-patch16-224",
        imageBlob,
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            "Content-Type": imageFile.type, // auto-detects image/png, image/jpeg, etc.
          },
        }
      );

      console.log(response.data);
      setResult(JSON.stringify(response.data, null, 2));

      if (Array.isArray(response.data)) {
        setResult(
          `🧠 Top Prediction: ${response.data[0].label} (${(
            response.data[0].score * 100
          ).toFixed(2)}%)`
        );
      }
    } catch (error) {
      console.error(error);
      setResult(
        "❌ Error: " +
        (error.response?.data?.error ||
          error.message ||
          "Unknown error occurred.")
      );
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-4 text-rose-700">
        Sample AI Image Analyzer using Hugging Face
      </h1>

      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="mb-4"
      />

      {imagePreview && (
        <img
          src={imagePreview}
          alt="Uploaded"
          className="w-72 h-72 object-cover rounded-xl shadow-md mb-4"
        />
      )}

      <button
        onClick={analyzeImage}
        disabled={loading}
        className="bg-rose-600 text-white px-6 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50"
      >
        {loading ? "Analyzing..." : "Analyze Image"}
      </button>

      <pre className="bg-gray-100 text-left mt-6 p-4 rounded-lg w-full max-w-xl overflow-auto text-sm">
        {result || "Upload an image and click Analyze."}
      </pre>
    </div>
  );
}

export default App;
