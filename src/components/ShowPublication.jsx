import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function ShowPublication({ token }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [publication, setPublication] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPublication = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3000/api/v1/publications/${id}`, {
        headers: { Authorization: `${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch publication");
      }

      setPublication(data.data);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && id) {
      fetchPublication();
    }
  }, [token, id]);

  if (loading) {
    return <p>Loading publication...</p>;
  }

  if (!publication) {
    return (
      <div>
        <p>Publication not found.</p>
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/publications")}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="card p-4 shadow mt-3">
      <p><strong>Title:</strong></p>
      <p>{publication.title}</p>

      <p><strong>Status:</strong></p>
      <p>{publication.status}</p>
      
      <p><strong>Content:</strong></p>
      <p>{publication.content}</p>

      <button className="btn btn-secondary mt-3" onClick={() => navigate("/publications")}>
        Back
      </button>
    </div>
  );
}

export default ShowPublication;
