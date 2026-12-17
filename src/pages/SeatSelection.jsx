
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "../services/api";
import "../styles/SeatSelection.css";

function SeatSelection() {
    const { scheduleId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const passengerCount = Math.max(
        1,
        Math.min(9, Number(searchParams.get("passengers")) || 1)
    );

    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSeats = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/api/flights/${scheduleId}/seats`
                );

                setSeats(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load seats. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSeats();
    }, [scheduleId]);

    const toggleSeat = (seat) => {
        if (seat.seatStatus !== "AVAILABLE") return;

        setSelectedSeats((current) => {
            const alreadySelected = current.some(
                (item) => item.flightSeatId === seat.flightSeatId
            );

            if (alreadySelected) {
                return current.filter(
                    (item) => item.flightSeatId !== seat.flightSeatId
                );
            }

            if (current.length >= passengerCount) {
                alert(`You can select only ${passengerCount} seat(s).`);
                return current;
            }

            return [...current, seat];
        });
    };

    const totalAmount = selectedSeats.reduce(
        (total, seat) => total + Number(seat.seatPrice || 0),
        0
    );

    const businessSeats = seats.filter(
        (seat) => seat.seatClass?.toUpperCase() === "BUSINESS"
    );

    const economySeats = seats.filter(
        (seat) => seat.seatClass?.toUpperCase() === "ECONOMY"
    );

    const isSelected = (seat) =>
        selectedSeats.some(
            (item) => item.flightSeatId === seat.flightSeatId
        );

    const renderSeat = (seat) => {
        const selected = isSelected(seat);
        const booked = seat.seatStatus !== "AVAILABLE";

        return (
            <button
                key={seat.flightSeatId}
                type="button"
                className={`seat-button ${selected ? "seat-selected" :
                        booked ? "seat-booked" : "seat-available"
                    }`}
                disabled={booked}
                onClick={() => toggleSeat(seat)}
                title={`${seat.seatNumber} - ₹${seat.seatPrice}`}
            >
                <span>{seat.seatNumber}</span>
                <small>₹{Number(seat.seatPrice).toLocaleString("en-IN")}</small>
                {seat.exitRow && (
                    <span className="exit-label">EXIT</span>
                )}
            </button>
        );
    };

    if (loading) {
        return (
            <div className="seat-loading">
                <div className="seat-spinner"></div>
                <h2>Loading Seats...</h2>
                <p>Please wait while we prepare your seat map.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="seat-loading">
                <h2>Unable to Load Seats</h2>
                <p>{error}</p>
                <button onClick={() => navigate(-1)}>Go Back</button>
            </div>
        );
    }

    return (
        <div className="seat-page">

            {/* NAVBAR */}
            <header className="seat-navbar">
                <div className="seat-nav-inner">
                    <div className="seat-logo" onClick={() => navigate("/")}>
                        ✈ AirBooking
                    </div>

                    <button onClick={() => navigate(-1)}>
                        ← Back to Flights
                    </button>
                </div>
            </header>

            {/* PAGE HEADER */}
            <section className="seat-hero">
                <div className="seat-container">
                    <span>PERSONALIZE YOUR JOURNEY</span>
                    <h1>Select Your Seat</h1>
                    <p>Choose your preferred seats and enjoy a comfortable journey.</p>
                </div>
            </section>

            <main className="seat-container seat-main">

                <div className="seat-page-heading">
                    <div>
                        <h2>Choose Your Seats</h2>
                        <p>
                            Flight Schedule #{scheduleId} · {passengerCount} Passenger(s)
                        </p>
                    </div>

                    <div className="seat-legend">
                        <span><i className="legend-available"></i> Available</span>
                        <span><i className="legend-selected"></i> Selected</span>
                        <span><i className="legend-booked"></i> Unavailable</span>
                    </div>
                </div>

                <div className="seat-layout">

                    {/* SEAT MAP */}
                    <section className="aircraft-panel">
                        <div className="aircraft-title">
                            <span>✈</span>
                            <div>
                                <h3>Aircraft Seat Map</h3>
                                <p>Select up to {passengerCount} seat(s)</p>
                            </div>
                        </div>

                        <div className="aircraft-body">

                            <div className="cockpit">
                                <div className="cockpit-window"></div>
                                <span>FRONT OF AIRCRAFT</span>
                            </div>

                            {businessSeats.length > 0 && (
                                <div className="seat-class-section">
                                    <div className="class-heading">
                                        <h3>Business Class</h3>
                                        <span>Premium Comfort</span>
                                    </div>

                                    <div className="seat-grid">
                                        {businessSeats.map(renderSeat)}
                                    </div>
                                </div>
                            )}

                            {economySeats.length > 0 && (
                                <div className="seat-class-section economy-section">
                                    <div className="class-heading">
                                        <h3>Economy Class</h3>
                                        <span>Comfortable Journey</span>
                                    </div>

                                    <div className="seat-grid">
                                        {economySeats.map(renderSeat)}
                                    </div>
                                </div>
                            )}

                            {seats.length === 0 && (
                                <p className="no-seats">No seats found for this flight.</p>
                            )}

                            <div className="aircraft-tail">
                                <span>REAR OF AIRCRAFT</span>
                            </div>
                        </div>
                    </section>

                    {/* SUMMARY */}
                    <aside className="seat-summary">

                        <div className="summary-heading">
                            <h3>Your Selection</h3>
                            <span>{selectedSeats.length}/{passengerCount}</span>
                        </div>

                        <p className="summary-description">
                            Select {passengerCount} seat(s) to continue.
                        </p>

                        <div className="selected-seat-list">
                            {selectedSeats.length === 0 ? (
                                <div className="empty-selection">
                                    <span>💺</span>
                                    <p>No seats selected yet</p>
                                </div>
                            ) : (
                                selectedSeats.map((seat) => (
                                    <div
                                        className="selected-seat-item"
                                        key={seat.flightSeatId}
                                    >
                                        <div>
                                            <strong>Seat {seat.seatNumber}</strong>
                                            <small>{seat.seatClass}</small>
                                        </div>

                                        <strong>
                                            ₹{Number(seat.seatPrice).toLocaleString("en-IN")}
                                        </strong>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="summary-divider"></div>

                        <div className="summary-total">
                            <span>Total Amount</span>
                            <h2>₹{totalAmount.toLocaleString("en-IN")}</h2>
                        </div>

                        <button
                            className="continue-booking-btn"
                            disabled={selectedSeats.length !== passengerCount}
                            onClick={() =>
                                navigate("/passenger-details", {
                                    state: {
                                        scheduleId,
                                        passengers: passengerCount,
                                        selectedSeats,
                                        totalAmount
                                    }
                                })
                            }
                        >
                            Continue to Booking →
                        </button>
                        <p className="summary-secure">
                            🔒 Secure booking experience
                        </p>
                    </aside>
                </div>
            </main>

            <footer className="seat-footer">
                <div className="seat-container">
                    <strong>✈ AirBooking</strong>
                    <p>© 2026 AirBooking. Your journey, our priority.</p>
                </div>
            </footer>
        </div>
    );
}

export default SeatSelection;
