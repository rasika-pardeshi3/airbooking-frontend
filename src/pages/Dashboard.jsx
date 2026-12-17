
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch logged-in user details
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/api/users/me");
        setUser(response.data);
      } catch (err) {
        console.error("Profile Error:", err);

        if (err.response?.status === 401 ||
          err.response?.status === 403) {
          sessionStorage.removeItem("token");
          navigate("/auth", { replace: true });
          return;
        }

        setError("Unable to load profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    navigate("/auth", { replace: true });
  };

  if (loading) {
    return <div className="dashboard-page">Loading Dashboard...</div>;
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      <header className="dashboard-navbar">
        <Link to="/" className="dashboard-brand">
          ✈ AirBooking
        </Link>

        <div className="dashboard-nav-actions">
          <span>My Account</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-container">

        <section className="welcome-section">
          <div>
            <h1>
              Welcome, {user?.fullName || "Traveler"}!
            </h1>
            <p>
              Your journey starts here. Explore and book your flights.
            </p>
          </div>
        </section>

        <section className="dashboard-cards">

          <div className="dashboard-card">
            <div className="dashboard-icon">✈️</div>
            <h3>Search Flights</h3>
            <p>Find the best flights for your next journey.</p>
            <button onClick={() => navigate("/")}>
              Search Now
            </button>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-icon">🎫</div>
            <h3>My Bookings</h3>
            <p>View and manage your flight bookings.</p>
            <button onClick={() => navigate("/my-bookings")}>
              View Bookings
            </button>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-icon">👤</div>
            <h3>My Profile</h3>
            <p>Manage your personal account details.</p>
            <button
              onClick={() =>
                document.getElementById("profile-section")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              View Profile
            </button>
          </div>

        </section>

        <section className="dashboard-info" id="profile-section">
          <h2>My Profile</h2>

          <p><strong>Full Name:</strong> {user?.fullName}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Phone:</strong> {user?.phone}</p>
          <p><strong>Account Status:</strong> {user?.status}</p>
        </section>

      </main>

      <footer className="dashboard-footer">
        © 2026 AirBooking. All rights reserved.
      </footer>

    </div>
  );
}

export default Dashboard;
