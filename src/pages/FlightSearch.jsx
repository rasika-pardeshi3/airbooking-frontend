
import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/FlightSearch.css";

function FlightSearch() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [from, setFrom] = useState(searchParams.get("from") || "PNQ");
    const [to, setTo] = useState(searchParams.get("to") || "BOM");
    const [date, setDate] = useState(searchParams.get("date") || "2027-01-10");

    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [sortBy, setSortBy] = useState("price");

    const passengers = searchParams.get("passengers") || "1";

    const searchFlights = async (fromCode, toCode, travelDate) => {
        setLoading(true);
        setError("");
        setFlights([]);

        try {
            const response = await api.get("/api/flights/search", {
                params: {
                    from: fromCode,
                    to: toCode,
                    date: travelDate
                }
            });

            setFlights(response.data);

            if (response.data.length === 0) {
                setError("No flights found. Try another date or route.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load flights. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fromParam = searchParams.get("from");
        const toParam = searchParams.get("to");
        const dateParam = searchParams.get("date");

        if (fromParam && toParam && dateParam) {
            setFrom(fromParam);
            setTo(toParam);
            setDate(dateParam);
            searchFlights(fromParam, toParam, dateParam);
        }
    }, [searchParams]);

    const handleSearch = (e) => {
        e.preventDefault();

        if (from.trim().toUpperCase() === to.trim().toUpperCase()) {
            setError("Departure and destination cannot be the same.");
            return;
        }

        const params = new URLSearchParams({
            from: from.trim().toUpperCase(),
            to: to.trim().toUpperCase(),
            date,
            passengers
        });

        navigate(`/flights?${params.toString()}`);
    };

    const sortedFlights = [...flights].sort((a, b) => {
        if (sortBy === "price") {
            return Number(a.minSeatPrice ?? a.baseFare) -
                Number(b.minSeatPrice ?? b.baseFare);
        }

        if (sortBy === "duration") {
            return a.durationMinutes - b.durationMinutes;
        }

        return new Date(a.departureDateTime) -
            new Date(b.departureDateTime);
    });

    const formatTime = (value) => {
        if (!value) return "--:--";

        return new Date(value).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const formatDate = (value) => {
        if (!value) return "";

        return new Date(value).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;

        return `${hours > 0 ? `${hours}h ` : ""}${mins}m`;
    };

    return (
        <div className="flight-page">

            {/* NAVBAR */}
            <header className="flight-navbar">
                <div className="flight-nav-inner">
                    <div className="flight-logo" onClick={() => navigate("/")}>
                        <span>✈</span> AirBooking
                    </div>

                    <div className="flight-nav-right">
                        <button onClick={() => navigate("/")}>
                            Home
                        </button>
                        <button onClick={() => navigate("/dashboard")}>
                            My Account
                        </button>
                    </div>
                </div>
            </header>

            {/* SEARCH HEADER */}
            <section className="results-hero">
                <div className="results-container">
                    <div className="results-heading">
                        <span className="results-eyebrow">
                            YOUR JOURNEY STARTS HERE
                        </span>
                        <h1>Find Your Perfect Flight</h1>
                        <p>Compare flights and choose the best journey for you.</p>
                    </div>

                    <form className="results-search-form" onSubmit={handleSearch}>
                        <div className="result-input">
                            <label>FROM</label>
                            <input
                                value={from}
                                onChange={(e) => setFrom(e.target.value.toUpperCase())}
                                placeholder="PNQ"
                                required
                            />
                        </div>

                        <div className="result-input">
                            <label>TO</label>
                            <input
                                value={to}
                                onChange={(e) => setTo(e.target.value.toUpperCase())}
                                placeholder="BOM"
                                required
                            />
                        </div>

                        <div className="result-input">
                            <label>DEPARTURE DATE</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="result-input">
                            <label>PASSENGERS</label>
                            <div className="passenger-display">
                                <span>👤</span> {passengers} Passenger
                                {Number(passengers) > 1 ? "s" : ""}
                            </div>
                        </div>

                        <button className="update-search-btn" type="submit">
                            Search Flights →
                        </button>
                    </form>
                </div>
            </section>

            {/* RESULTS */}
            <main className="results-container results-main">

                <div className="results-topline">
                    <div>
                        <h2>
                            {from} <span>✈</span> {to}
                        </h2>
                        <p>
                            {formatDate(date)} · {passengers} Passenger
                            {Number(passengers) > 1 ? "s" : ""}
                        </p>
                    </div>

                    <div className="sort-control">
                        <label>Sort by</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="price">Lowest Price</option>
                            <option value="duration">Shortest Duration</option>
                            <option value="departure">Departure Time</option>
                        </select>
                    </div>
                </div>

                <div className="results-layout">

                    {/* FILTER SIDEBAR */}
                    <aside className="filter-sidebar">
                        <h3>Why book with us?</h3>

                        <div className="filter-benefit">
                            <span>✓</span>
                            <div>
                                <strong>Easy Booking</strong>
                                <small>Simple booking experience</small>
                            </div>
                        </div>

                        <div className="filter-benefit">
                            <span>₹</span>
                            <div>
                                <strong>Best Prices</strong>
                                <small>Compare available fares</small>
                            </div>
                        </div>

                        <div className="filter-benefit">
                            <span>♧</span>
                            <div>
                                <strong>Secure Journey</strong>
                                <small>Convenient travel planning</small>
                            </div>
                        </div>

                        <div className="filter-note">
                            <strong>Travel Tip</strong>
                            <p>
                                Check your departure time and seat availability
                                before selecting your flight.
                            </p>
                        </div>
                    </aside>

                    {/* FLIGHT LIST */}
                    <section className="flight-results-list">

                        {loading && (
                            <div className="results-message">
                                <div className="loading-spinner"></div>
                                <h3>Finding your flights...</h3>
                                <p>Please wait while we search available flights.</p>
                            </div>
                        )}

                        {!loading && error && (
                            <div className="results-message error-message">
                                <div className="message-icon">✈</div>
                                <h3>No Flights to Show</h3>
                                <p>{error}</p>
                                <button onClick={() => navigate("/")}>
                                    Change Search
                                </button>
                            </div>
                        )}

                        {!loading && !error && sortedFlights.length > 0 && (
                            <>
                                <div className="available-heading">
                                    <div>
                                        <h3>Available Flights</h3>
                                        <p>{flights.length} flight option(s) found</p>
                                    </div>
                                    <span className="available-badge">
                                        ● Available
                                    </span>
                                </div>

                                {sortedFlights.map((flight) => (
                                    <article
                                        className="flight-card"
                                        key={flight.scheduleId}
                                    >
                                        <div className="airline-info">
                                            <div className="airline-icon">
                                                ✈
                                            </div>

                                            <div>
                                                <h3>{flight.airlineName}</h3>
                                                <p>{flight.flightNumber}</p>
                                            </div>
                                        </div>

                                        <div className="flight-timing">
                                            <div className="airport-time">
                                                <h2>
                                                    {formatTime(flight.departureDateTime)}
                                                </h2>
                                                <strong>{flight.departureAirportCode}</strong>
                                                <small>{flight.departureCity}</small>
                                            </div>

                                            <div className="flight-duration">
                                                <small>
                                                    {formatDuration(flight.durationMinutes)}
                                                </small>
                                                <div className="duration-line">
                                                    <span></span>
                                                    <b>✈</b>
                                                    <span></span>
                                                </div>
                                                <small>Direct Flight</small>
                                            </div>

                                            <div className="airport-time">
                                                <h2>
                                                    {formatTime(flight.arrivalDateTime)}
                                                </h2>
                                                <strong>{flight.arrivalAirportCode}</strong>
                                                <small>{flight.arrivalCity}</small>
                                            </div>
                                        </div>

                                        <div className="flight-card-bottom">
                                            <div className="seat-info">
                                                <span>◉</span>
                                                {flight.availableSeats} Seats Available
                                            </div>

                                            <div className="flight-price">
                                                <small>Starting from</small>
                                                <h2>
                                                    ₹{Number(
                                                        flight.minSeatPrice ?? flight.baseFare
                                                    ).toLocaleString("en-IN")}
                                                </h2>
                                                <small>Per passenger</small>
                                            </div>

                                            <button
                                                className="select-flight-btn"
                                                disabled={!flight.availableSeats}
                                                onClick={() =>
                                                    navigate(
                                                        `/seats/${flight.scheduleId}?passengers=${passengers}`
                                                    )
                                                }
                                            >
                                                Select Flight →
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </>
                        )}
                    </section>
                </div>
            </main>

            <footer className="flight-footer">
                <div className="results-container">
                    <strong>✈ AirBooking</strong>
                    <p>© 2026 AirBooking. Your journey, our priority.</p>
                </div>
            </footer>
        </div>
    );
}

export default FlightSearch;
