"use client";

import { useState } from "react";

interface FaceLocation {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface ComparisonResult {
  face1_id: string;
  face2_id: string;
  face1_location: FaceLocation;
  face2_location: FaceLocation;
  best_result?: {
    msg: string;
    face_match: number;
    model: string;
    variation: string;
  };
  all_results?: {
    msg: string;
    face_match: number;
    model: string;
    variation: string;
  }[];
}

interface ApiResponse {
  num_faces_detected: number;
  comparisons: ComparisonResult[];
}

export default function Home() {
  const [image1, setImage1] = useState<File | null>(null);
  const [image2, setImage2] = useState<File | null>(null);
  const [results, setResults] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // Handle uploads
  const handleUpload = async () => {
    if (!image1 || !image2) {
      alert("Please upload both images!");
      return;
    }

    setLoading(true);
    setResults(null);

    const formData = new FormData();
    formData.append("image1", image1);
    formData.append("image2", image2);

    try {
      const res = await fetch("http://localhost:5000/compare_faces_all", {
        method: "POST",
        body: formData,
      });

      const data: ApiResponse = await res.json();
      setResults(data);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Error comparing faces!");
    }
    setLoading(false);
  };

  // Draw bounding boxes on images
const drawFaces = (
  imgUrl: string | null,
  faces: { id: string; location: FaceLocation }[] | undefined,
  title: string
) => {
  if (!imgUrl) return null;

  return (
    <div className="inline-block m-2">
      <h3 className="text-center font-bold">{title}</h3>

      <div className="relative inline-block">
        <img
          src={imgUrl}
          alt="Uploaded"
          className="max-w-md border rounded"
          id={`img-${title}`}
        />

        {/* Bounding boxes */}
        {faces?.map((face, i) => {
          const { top, right, bottom, left } = face.location;

          // Adjust for scaling: get the rendered image size
          const imgElement = document.getElementById(`img-${title}`) as HTMLImageElement | null;
          let scaleX = 1, scaleY = 1;
          if (imgElement) {
            scaleX = imgElement.clientWidth / imgElement.naturalWidth;
            scaleY = imgElement.clientHeight / imgElement.naturalHeight;
          }

          const style: React.CSSProperties = {
            position: "absolute",
            top: top * scaleY,
            left: left * scaleX,
            width: (right - left) * scaleX,
            height: (bottom - top) * scaleY,
            border: "2px solid red",
            color: "red",
            fontSize: "12px",
            fontWeight: "bold",
            background: "rgba(255,0,0,0.2)",
          };

          return (
            <div key={i} style={style}>
              {face.id}
            </div>
          );
        })}
      </div>
    </div>
  );
};


  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Face Comparison</h1>

      {/* Upload Inputs */}
      <div className="flex gap-4 mb-4">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage1(e.target.files?.[0] || null)}
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage2(e.target.files?.[0] || null)}
        />
      </div>

      <button
        onClick={handleUpload}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-800"
      >
        {loading ? "Comparing..." : "Compare Faces"}
      </button>

      {/* Results */}
      {results && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Results</h2>

          <div className="flex gap-4 mt-4">
            {/* Show image1 with bounding boxes */}
            {drawFaces(
              image1 ? URL.createObjectURL(image1) : null,
              results.comparisons?.map((c) => ({
                id: c.face1_id,
                location: c.face1_location,
              })),
              "Image 1"
            )}

            {/* Show image2 with bounding boxes */}
            {drawFaces(
              image2 ? URL.createObjectURL(image2) : null,
              results.comparisons?.map((c) => ({
                id: c.face2_id,
                location: c.face2_location,
              })),
              "Image 2"
            )}
          </div>
          <div>
            <p className="mt-4">
              Number of Faces Detected: {results.num_faces_detected}
            </p>
            {results.comparisons?.map((comparison, i) => (
              <p key={i}>
              Face Location: {comparison?.face1_location.top}, {comparison?.face1_location.right}, {comparison?.face1_location.bottom}, {comparison?.face1_location.left} -
             Face 2 Location {comparison?.face2_location.top}, {comparison?.face2_location.right}, {comparison?.face2_location.bottom}, {comparison?.face2_location.left}
                
                {/* Comparison {i + 1} - Face 1 ID: {comp.face1_id}, Face 2 ID: {comp.face2_id} */}
              </p>
              
            ))}
          </div>

          {/* Table of Comparisons */}
          <table className="w-full border mt-6">
            <thead>
              <tr className="bg-blue-200">
                <th className="p-2 border">Face 1</th>
                <th className="p-2 border">Face 2</th>
                <th className="p-2 border">Model</th>
                <th className="p-2 border">Variation</th>
                <th className="p-2 border">Best Match</th>
                <th className="p-2 border">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {results.comparisons?.map((comparison, i) => (
                comparison?.all_results?.map((comp,i)=>(
                <tr key={i} className="border">
                  <td className="p-2 border">{comparison.face1_id}</td>
                  <td className="p-2 border">{comparison.face2_id}</td>
                  <td className="p-2 border">
                    {comp?.model || "N/A"}
                  </td>
                  <td className="p-2 border">
                    {comp?.variation || "N/A"}
                  </td>
                  <td className="p-2 border">
                    {comp?.msg || "N/A"}
                  </td>
                  <td className="p-2 border">
                    {comp?.face_match
                      ? comp.face_match.toFixed(2) + "%"
                      : "0%"}
                  </td>
                  </tr>)
                  )
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
