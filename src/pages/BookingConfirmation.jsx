
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PayNowButton from "../components/PayNowButton";
import "../styles/BookingConfirmation.css";

function BookingConfirmation() {
    const location = useLocation();
    const navigate = useNavigate();

    const booking = location.state?.booking;

    if (!booking) {
        return (
            <div className="confirmation-page">
                <div className="confirmation-card">
                    <h2>Booking Details Not Found</h2>

                    <p>
                        Please search flights and create your booking again.
                    </p>

                    <button
                        className="confirmation-dashboard-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const isPending = booking.bookingStatus === "PENDING";
    const isConfirmed = booking.bookingStatus === "CONFIRMED";

    return (
        <div className="confirmation-page">

            <div className="confirmation-card">

                {/* Booking Icon */}
                <div className="confirmation-icon">
                    {isConfirmed ? "✓" : "!"}
                </div>

                {/* Heading */}
                <h1>
                    {isConfirmed
                        ? "Booking Confirmed Successfully!"
                        : "Booking Created Successfully!"}
                </h1>

                <p className="confirmation-message">
                    {isConfirmed
                        ? "Your payment has been verified and your booking is confirmed."
                        : "Your booking request has been saved. Complete your payment to confirm your booking."}
                </p>

                {/* Booking Details */}
                <div className="confirmation-details">

                    <div>
                        <span>PNR Number</span>
                        <strong>{booking.pnr}</strong>
                    </div>

                    <div>
                        <span>Booking ID</span>
                        <strong>{booking.id}</strong>
                    </div>

                    <div>
                        <span>Booking Status</span>
                        <strong>{booking.bookingStatus}</strong>
                    </div>

                    <div>
                        <span>Passengers</span>
                        <strong>{booking.totalPassengers}</strong>
                    </div>

                    <div>
                        <span>Total Amount</span>
                        <strong>
                            ₹
                            {Number(booking.totalAmount).toLocaleString(
                                "en-IN"
                            )}
                        </strong>
                    </div>

                    <div>
                        <span>Currency</span>
                        <strong>{booking.currency}</strong>
                    </div>

                </div>

                {/* Payment Section */}
                {isPending && (
                    <div className="payment-section">

                        <h2>Complete Your Payment</h2>

                        <p>
                            Please complete the payment to confirm your flight booking.
                        </p>

                        <PayNowButton bookingId={booking.id} />

                    </div>
                )}

                {isConfirmed && (
                    <div className="payment-success-message">
                        Payment Successful! Your flight booking is confirmed.
                    </div>
                )}

                {/* Navigation */}
                <div className="confirmation-actions">

                    <button
                        className="confirmation-dashboard-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        Go to Dashboard
                    </button>

                    <button
                        className="confirmation-home-btn"
                        onClick={() => navigate("/")}
                    >
                        Back to Home
                    </button>

                </div>

            </div>

        </div>
    );
}

export default BookingConfirmation;
