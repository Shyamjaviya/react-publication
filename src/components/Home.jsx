import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

function Home({ token, onLogout }) {
  const [publications, setPublications] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");

  const navigate = useNavigate();

  const fetchPublications = async (token, status = "") => {
    try {
      let url = "http://localhost:3000/api/v1/publications";
      if (status !== "") {
        url += `?status=${status}`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `${token}` },
      });

      const data = await response.json();
      setPublications(data.data);
    } catch (error) {
      console.error("Error fetching publications:", error);
    }
  };

  const handleSignOut = async () => {
    if (!(await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Sign Out",
      cancelButtonText: "Cancel",
    })).isConfirmed) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      Swal.fire("You are already logged out!", "", "info");
      onLogout();
    }

    try {
      const response = await fetch("http://localhost:3000/sign_out", {
        method: "DELETE",
        headers: {
          Authorization: `${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.removeItem("token");
        onLogout();

        Swal.fire({
          icon: "success",
          title: "Logged Out",
          text: data.message || "Sign out successful",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Logout Failed",
          text: data.message || "Unable to log out",
        });
      }
    } catch (error) {
      console.log(error);
      Swal.fire("Error", "Server error while logging out", "error");
    }
  };


  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This publication will be deleted permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      const response = await fetch(`http://localhost:3000/api/v1/publications/${id}`, {
        method: "DELETE",
        headers: { Authorization: `${token}` },
      });

      const data = await response.json();

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Deleted",
          text: data.message || "Publication deleted successfully",
        });

        setPublications((prev) => prev.filter((pub) => pub.id !== id));
      } else {
        Swal.fire({
          icon: "error",
          title: "Delete Failed",
          text: data.message || "Unable to delete publication",
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Server error while deleting publication", "error");
    }
  };

  useEffect(() => {
    if (token) {
      fetchPublications(token, statusFilter);
    }
  }, [token, statusFilter]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Publication Listing</h2>
        <button className="btn btn-danger" onClick={handleSignOut}>Sign Out</button>
      </div>


      <label>
        Filter by status:{" "}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          <option value="0">Draft</option>
          <option value="1">Published</option>
          <option value="2">Archived</option>
        </select>
      </label>

      <table className="table mt-3">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Title</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {
            publications.length > 0 
            ?
             (
              <>
              {publications.map((publication) => (
                <tr key={publication.id}>
                  <td>{publication.id}</td>
                  <td>{publication.title}</td>
                  <td>{publication.status}</td>
                  <td>
                    <button className="btn btn-primary" onClick={() => navigate(`/show/${publication.id}`)}>Show</button> | 
                    <button className="btn btn-warning" onClick={() => navigate(`/edit/${publication.id}`)}>Edit</button> | 
                    <button className="btn btn-danger" onClick={() => handleDelete(publication.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              </>
             )
            :
             (
              <>
                <tr>
                  <td colSpan="4" className="text-center">
                    No records found
                  </td>
                </tr>
              </>
             )
          }

        </tbody>
      </table>
    </div>
  );
}

export default Home;
