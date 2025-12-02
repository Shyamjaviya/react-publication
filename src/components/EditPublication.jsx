import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function EditPublication({ token }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formValues, setFormValues] = useState({
    title: "",
    content: "",
    status: 0,
  });

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: name === "status" ? parseInt(value, 10) : value,
    }));
  };

  // Validate form fields
  const validateForm = () => {
    const errors = {};
    if (!formValues.title.trim()) errors.title = "Title is required";
    if (!formValues.content.trim()) errors.content = "Content is required";
    return errors;
  };

  // Fetch publication details
  useEffect(() => {
    const fetchPublication = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:3000/api/v1/publications/${id}`, {
          headers: { Authorization: `${token}` },
        });

        const data = await response.json();

        if (response.ok) {
          setFormValues({
            title: data.data.title || "",
            content: data.data.content || "",
            status: Number(data.data.status) || 0, // ensure numeric
          });
        } else {
          Swal.fire("Error", data.message || "Failed to fetch publication details", "error");
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Server error while fetching publication details", "error");
      } finally {
        setLoading(false);
      }
    };

    if (token && id) {
      fetchPublication();
    }
  }, [id, token]);

  // Handle update submission
  const handleUpdate = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const response = await fetch(`http://localhost:3000/api/v1/publications/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${token}`,
        },
        body: JSON.stringify({
          publication: {
            title: formValues.title,
            content: formValues.content,
            status: formValues.status,
          },
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: data.message || "Publication updated successfully",
        });
        navigate("/");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: data.message || "Failed to update publication",
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Server error while updating publication",
      });
    }
  };

  if (loading) {
    return <p>Loading publication details...</p>;
  }

  return (
    <div>
      <h2>Edit Publication</h2>

      <form onSubmit={handleUpdate}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            type="text"
            name="title"
            className={`form-control ${formErrors.title ? "is-invalid" : ""}`}
            value={formValues.title}
            onChange={handleChange}
          />
          {formErrors.title && <div className="invalid-feedback">{formErrors.title}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Content</label>
          <textarea
            name="content"
            className={`form-control ${formErrors.content ? "is-invalid" : ""}`}
            value={formValues.content}
            onChange={handleChange}
          />
          {formErrors.content && <div className="invalid-feedback">{formErrors.content}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Status</label>
          <select
            name="status"
            className="form-select"
            value={formValues.status}
            onChange={handleChange}
          >
            <option value={0}>Draft</option>
            <option value={1}>Published</option>
            <option value={2}>Archived</option>
          </select>
        </div>

        <button type="submit" className="btn btn-success">Update</button>{" "}
        <button type="button" className="btn btn-secondary" onClick={() => navigate("/")}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditPublication;
