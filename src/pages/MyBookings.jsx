
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/MyBookings.css";

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await api.get("/api/bookings/my-bookings");
            setBookings(response.data);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load your bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN");
    };

    if (loading) {
        return (
            <div className="my-bookings-page">
                <h2>Loading Your Bookings...</h2>
            </div>
        );
    }

    return (
        <div className="my-bookings-page">

            <div className="my-bookings-header">
                <div>
                    <h1>My Bookings</h1>
                    <p>Manage and view your flight reservations.</p>
                </div>

                <button onClick={() => navigate("/")}>
                    Search Flights
                </button>
            </div>

            {error && (
                <div className="bookings-error">
                    {error}
                </div>
            )}

            {!error && bookings.length === 0 && (
                <div className="no-bookings">
                    <h2>No Bookings Found</h2>
                    <p>You have not booked any flights yet.</p>

                    <button onClick={() => navigate("/")}>
                        Book Your First Flight
                    </button>
                </div>
            )}

            <div className="bookings-list">

                {bookings.map((booking) => (
                    <div className="booking-card" key={booking.id}>

                        <div className="booking-card-header">
                            <div>
                                <span>PNR NUMBER</span>
                                <h3>{booking.pnr}</h3>
                            </div>

                            <span
                                className={`booking-status ${
                                    booking.bookingStatus?.toLowerCase()
                                }`}
                            >
                                {booking.bookingStatus}
                            </span>
                        </div>

                        <div className="booking-card-details">

                            <div>
                                <span>Booking ID</span>
                                <strong>{booking.id}</strong>
                            </div>

                            <div>
                                <span>Schedule ID</span>
                                <strong>{booking.scheduleId}</strong>
                            </div>

                            <div>
                                <span>Passengers</span>
                                <strong>{booking.totalPassengers}</strong>
                            </div>

                            <div>
                                <span>Total Amount</span>
                                <strong>
                                    ₹{formatAmount(booking.totalAmount)}
                                </strong>
                            </div>

                            <div>
                                <span>Booking Date</span>
                                <strong>
                                    {booking.createdAt
                                        ? new Date(
                                            booking.createdAt
                                        ).toLocaleDateString("en-IN")
                                        : "N/A"}
                                </strong>
                            </div>

                        </div>

                        <div className="booking-card-footer">
                            <button
                                onClick={() =>
                                    navigate(
                                        `/booking-details/${booking.id}`
                                    )
                                }
                            >
                                View Details
                            </button>
                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default MyBookings;
