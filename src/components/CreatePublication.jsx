import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

function CreatePublication({ token }) {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    statusFilter: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "statusFilter" ? parseInt(value, 10) : value,
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    if (!formData.content.trim()) errors.content = "Content is required";
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/v1/publications", {
        method: "POST",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          publication: {
            title: formData.title,
            content: formData.content,
            status: formData.statusFilter,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.errors
          ? Array.isArray(data.errors)
            ? data.errors.join(", ")
            : data.errors
          : "Something went wrong!";
        throw new Error(errorMessage);
      }

      await Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Publication created successfully",
      });

      setFormData({ title: "", content: "", statusFilter: 0 });
    } catch (err) {
      console.error("Error:", err);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      console.log("Token:", token);
    }
  }, [token]);

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="form-group mt-3">
          <label>Title:</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            className={`form-control ${formErrors.title ? "is-invalid" : ""}`}
            placeholder="Enter your title"
            onChange={handleChange}
          />
          {formErrors.title && (
            <div className="invalid-feedback">{formErrors.title}</div>
          )}
        </div>

        <div className="form-group mt-3">
          <label>Content:</label>
          <input
            type="text"
            name="content"
            value={formData.content}
            className={`form-control ${formErrors.content ? "is-invalid" : ""}`}
            placeholder="Enter your content"
            onChange={handleChange}
          />
          {formErrors.content && (
            <div className="invalid-feedback">{formErrors.content}</div>
          )}
        </div>

        <div className="form-group mt-3">
          <label>Status:</label>
          <select
            name="statusFilter"
            value={formData.statusFilter}
            className="form-control"
            onChange={handleChange}
          >
            <option value="0">Draft</option>
            <option value="1">Published</option>
            <option value="2">Archived</option>
          </select>
        </div>

        <button
          type="submit"
          className="btn btn-success mt-3"
          disabled={isLoading}
        >
          {isLoading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </>
  );
}

export default CreatePublication;
