
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate
} from "react-router-dom";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import FlightSearch from "./pages/FlightSearch";
import SeatSelection from "./pages/SeatSelection";
import PassengerDetails from "./pages/PassengerDetails";
import BookingConfirmation from "./pages/BookingConfirmation";
import BookingDetails from "./pages/BookingDetails";
import MyBookings from "./pages/MyBookings";

import AdminDashboard from "./pages/AdminDashboard";

import "./App.css";

function Home() {
  const navigate = useNavigate();

  const [tripType, setTripType] = useState("oneway");
  const [from, setFrom] = useState("Pune (PNQ)");
  const [to, setTo] = useState("Mumbai (BOM)");
  const [departure, setDeparture] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState(1);

  const getAirportCode = (value) => {
    const match = value.match(/\(([A-Za-z]{3})\)/);
    return match ? match[1].toUpperCase() : value.trim().toUpperCase();
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (!from || !to || !departure) {
      alert("Please fill all required flight details.");
      return;
    }

    const fromCode = getAirportCode(from);
    const toCode = getAirportCode(to);

    if (fromCode === toCode) {
      alert("Departure and destination cannot be the same.");
      return;
    }

    if (!/^[A-Z]{3}$/.test(fromCode) || !/^[A-Z]{3}$/.test(toCode)) {
      alert("Please enter valid 3-letter airport codes.");
      return;
    }

    if (tripType === "roundtrip" && !returnDate) {
      alert("Please select your return date.");
      return;
    }

    if (tripType === "roundtrip" && returnDate < departure) {
      alert("Return date cannot be before departure date.");
      return;
    }

    const searchParams = new URLSearchParams({
      from: fromCode,
      to: toCode,
      date: departure,
      passengers: String(passengers),
      tripType
    });

    if (tripType === "roundtrip") {
      searchParams.set("returnDate", returnDate);
    }

    navigate(`/flights?${searchParams.toString()}`);
  };

  const token = sessionStorage.getItem("token");

  let roles = [];

  try {
    roles = JSON.parse(sessionStorage.getItem("roles") || "[]");
  } catch {
    roles = [];
  }

  const isAdmin = token && roles.includes("ADMIN");

  return (
    <div className="app">

      <header className="navbar">

        <Link to="/" className="brand">
          <span className="brand-icon">✈</span>
          AirBooking
        </Link>

        <nav className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#offers">Offers</a>
          <a href="#destinations">Destinations</a>
          <a href="#about">About Us</a>
        </nav>

        <div className="nav-actions">

          {token ? (
            <>
              {isAdmin ? (
                <Link to="/admin-dashboard" className="login-btn">
                  Admin Panel
                </Link>
              ) : (
                <Link to="/dashboard" className="login-btn">
                  My Dashboard
                </Link>
              )}

              <button
                className="login-btn"
                onClick={() => {
                  sessionStorage.clear();
                  navigate("/");
                  window.location.reload();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth" className="login-btn">
              Login
            </Link>
          )}

        </div>

      </header>

      <main>

        <section className="hero" id="home">

          <div className="hero-overlay"></div>

          <div className="hero-content">

            <span className="hero-tag">
              YOUR JOURNEY STARTS HERE
            </span>

            <h1>
              Explore The World
              <br />
              <span>With AirBooking</span>
            </h1>

            <p>
              Discover amazing destinations and book your flights
              at the best prices. Your next adventure awaits.
            </p>

          </div>

          <div className="search-wrapper">

            <form className="flight-search" onSubmit={handleSearch}>

              <div className="trip-options">

                <label>
                  <input
                    type="radio"
                    name="trip"
                    checked={tripType === "oneway"}
                    onChange={() => setTripType("oneway")}
                  />
                  One Way
                </label>

                <label>
                  <input
                    type="radio"
                    name="trip"
                    checked={tripType === "roundtrip"}
                    onChange={() => setTripType("roundtrip")}
                  />
                  Round Trip
                </label>

              </div>

              <div className="search-fields">

                <div className="field">
                  <label>FROM</label>
                  <input
                    type="text"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    placeholder="Pune (PNQ)"
                    required
                  />
                </div>

                <div className="field">
                  <label>TO</label>
                  <input
                    type="text"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="Mumbai (BOM)"
                    required
                  />
                </div>

                <div className="field">
                  <label>DEPARTURE</label>
                  <input
                    type="date"
                    value={departure}
                    onChange={(e) => setDeparture(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>

                {tripType === "roundtrip" && (
                  <div className="field">
                    <label>RETURN</label>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      min={departure || new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                )}

                <div className="field passenger-field">
                  <label>PASSENGERS</label>
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                      <option key={number} value={number}>
                        {number} Passenger{number > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <button className="search-btn" type="submit">
                  Search Flights <span>→</span>
                </button>

              </div>

            </form>

          </div>

        </section>

        <section className="benefits" id="offers">

          <div className="benefit">
            <span>✈️</span>
            <div>
              <h3>Easy Booking</h3>
              <p>Book your flight in a few simple steps.</p>
            </div>
          </div>

          <div className="benefit">
            <span>💰</span>
            <div>
              <h3>Best Prices</h3>
              <p>Find flights that fit your budget.</p>
            </div>
          </div>

          <div className="benefit">
            <span>🛡️</span>
            <div>
              <h3>Secure Payments</h3>
              <p>Enjoy safe and secure transactions.</p>
            </div>
          </div>

        </section>

        <section className="destinations" id="destinations">

          <div className="section-heading">
            <span>EXPLORE INDIA</span>
            <h2>Popular Destinations</h2>
            <p>Discover beautiful places for your next journey.</p>
          </div>

          <div className="destination-grid">

            <article className="destination-card destination-goa">
              <div>
                <h3>Goa</h3>
                <p>Beaches & sunshine</p>
              </div>
            </article>

            <article className="destination-card destination-delhi">
              <div>
                <h3>Delhi</h3>
                <p>History & culture</p>
              </div>
            </article>

            <article className="destination-card destination-mumbai">
              <div>
                <h3>Mumbai</h3>
                <p>The city that never sleeps</p>
              </div>
            </article>

          </div>

        </section>

        <section className="about-section" id="about">
          <h2>Travel More. Worry Less.</h2>
          <p>
            AirBooking makes flight discovery and booking simple,
            convenient and secure.
          </p>
        </section>

      </main>

      <footer className="footer">

        <Link to="/" className="brand">
          <span className="brand-icon">✈</span>
          AirBooking
        </Link>

        <p>© 2026 AirBooking. All rights reserved.</p>

      </footer>

    </div>
  );
}

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Home />} />

        <Route path="/auth" element={<Auth />} />

        <Route path="/flights" element={<FlightSearch />} />

        {/* Logged-in USER Routes */}
        <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>

          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/my-bookings" element={<MyBookings />} />

          <Route
            path="/booking-details/:bookingId"
            element={<BookingDetails />}
          />

          <Route
            path="/seats/:scheduleId"
            element={<SeatSelection />}
          />

          <Route
            path="/passenger-details"
            element={<PassengerDetails />}
          />

          <Route
            path="/booking-confirmation"
            element={<BookingConfirmation />}
          />

        </Route>

        {/* ADMIN Only Routes */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>

          <Route
            path="/admin-dashboard"
            element={<AdminDashboard />}
          />

        </Route>

      </Routes>

    </BrowserRouter>

  );
}

export default App;
