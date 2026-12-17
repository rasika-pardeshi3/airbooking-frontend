
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/BookingDetails.css";

function BookingDetails() {
    const { bookingId } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [passengers, setPassengers] = useState([]);
    const [payment, setPayment] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH BOOKING, PASSENGER AND PAYMENT DETAILS
    useEffect(() => {
        const fetchBookingDetails = async () => {
            try {
                const [
                    bookingResponse,
                    passengerResponse,
                    paymentResponse
                ] = await Promise.all([
                    api.get(`/api/bookings/${bookingId}`),
                    api.get(`/api/bookings/${bookingId}/passengers`),
                    api.get(`/api/payments/booking/${bookingId}`)
                ]);

                setBooking(bookingResponse.data);
                setPassengers(passengerResponse.data);
                setPayment(paymentResponse.data);

            } catch (err) {
                console.error("Booking Details Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load booking details."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchBookingDetails();
    }, [bookingId]);

    // FORMAT AMOUNT
    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN");
    };

    // LOADING
    if (loading) {
        return (
            <div className="booking-details-page">
                <h2>Loading Booking Details...</h2>
            </div>
        );
    }

    // ERROR
    if (error || !booking) {
        return (
            <div className="booking-details-page">
                <div className="booking-details-error">
                    <h2>Booking Details Not Found</h2>

                    <p>
                        {error || "Booking information is unavailable."}
                    </p>

                    <button onClick={() => navigate("/my-bookings")}>
                        Back to My Bookings
                    </button>
                </div>
            </div>
        );
    }


    const handleDownloadTicket = async () => {
        try {
            const response = await api.get(
                `/api/bookings/${bookingId}/ticket`,
                {
                    responseType: "blob"
                }
            );

            const pdfBlob = new Blob(
                [response.data],
                { type: "application/pdf" }
            );

            const downloadUrl = window.URL.createObjectURL(pdfBlob);

            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `AirBooking_Ticket_${booking.pnr}.pdf`;

            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(downloadUrl);

        } catch (error) {
            console.error("Ticket Download Error:", error);
            alert("Unable to download E-Ticket. Please try again.");
        }
    };


    return (
        <div className="booking-details-page">

            {/* NAVBAR */}
            <header className="booking-details-navbar">

                <h2 onClick={() => navigate("/")}>
                    ✈ AirBooking
                </h2>

                <button onClick={() => navigate("/my-bookings")}>
                    My Bookings
                </button>

            </header>

            <main className="booking-details-container">

                {/* PAGE HEADING */}
                <div className="booking-details-heading">

                    <div>
                        <h1>Booking Details</h1>

                        <p>
                            View your flight reservation information.
                        </p>
                    </div>

                    <button onClick={() => navigate("/my-bookings")}>
                        Back
                    </button>

                </div>

                {/* BOOKING INFORMATION */}
                <section className="booking-details-card">

                    <div className="booking-details-top">

                        <div>
                            <span>PNR NUMBER</span>
                            <h2>{booking.pnr}</h2>
                        </div>

                        <span
                            className={`booking-details-status ${booking.bookingStatus?.toLowerCase()
                                }`}
                        >
                            {booking.bookingStatus}
                        </span>

                    </div>

                    <div className="booking-details-grid">

                        <div>
                            <span>Booking ID</span>
                            <strong>{booking.id}</strong>
                        </div>

                        <div>
                            <span>Schedule ID</span>
                            <strong>{booking.scheduleId}</strong>
                        </div>

                        <div>
                            <span>Total Passengers</span>
                            <strong>{booking.totalPassengers}</strong>
                        </div>

                        <div>
                            <span>Currency</span>
                            <strong>{booking.currency}</strong>
                        </div>

                        <div>
                            <span>Base Amount</span>
                            <strong>
                                ₹{formatAmount(booking.baseAmount)}
                            </strong>
                        </div>

                        <div>
                            <span>Discount</span>
                            <strong>
                                ₹{formatAmount(booking.discountAmount)}
                            </strong>
                        </div>

                        <div>
                            <span>Tax Amount</span>
                            <strong>
                                ₹{formatAmount(booking.taxAmount)}
                            </strong>
                        </div>

                        <div>
                            <span>Booking Date</span>
                            <strong>
                                {formatDate(booking.createdAt)}
                            </strong>
                        </div>

                    </div>

                    <div className="booking-details-total">

                        <span>Total Booking Amount</span>

                        <h2>
                            ₹{formatAmount(booking.totalAmount)}
                        </h2>

                    </div>

                </section>

                {/* PASSENGER INFORMATION */}
                <section className="passenger-details-section">

                    <div className="passenger-details-heading">

                        <h2>Passenger Details</h2>

                        <span>
                            {passengers.length} Passenger(s)
                        </span>

                    </div>

                    {passengers.length === 0 ? (

                        <p className="no-passengers">
                            No passenger details found.
                        </p>

                    ) : (

                        <div className="passenger-details-list">

                            {passengers.map((passenger, index) => (

                                <div
                                    className="passenger-details-card"
                                    key={passenger.id || index}
                                >

                                    <div className="passenger-details-card-header">

                                        <h3>
                                            Passenger {index + 1}
                                        </h3>

                                        <span>
                                            {passenger.passengerType || "ADULT"}
                                        </span>

                                    </div>

                                    <div className="passenger-details-grid">

                                        <div>
                                            <span>Full Name</span>

                                            <strong>
                                                {passenger.firstName} {passenger.lastName}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Age</span>
                                            <strong>{passenger.age}</strong>
                                        </div>

                                        <div>
                                            <span>Gender</span>

                                            <strong>
                                                {passenger.gender || "N/A"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Seat ID</span>

                                            <strong>
                                                {passenger.flightSeatId || "N/A"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Passport Number</span>

                                            <strong>
                                                {passenger.passportNumber || "N/A"}
                                            </strong>
                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* PAYMENT INFORMATION */}
                <section className="payment-details-section">

                    <div className="payment-details-heading">

                        <h2>Payment Details</h2>

                        <span
                            className={`payment-status ${payment?.paymentStatus?.toLowerCase()
                                }`}
                        >
                            {payment?.paymentStatus || "NOT INITIATED"}
                        </span>

                    </div>

                    <div className="payment-details-card">

                        <div className="payment-details-grid">

                            <div>
                                <span>Payment Mode</span>

                                <strong>
                                    {payment?.paymentMode || "N/A"}
                                </strong>
                            </div>

                            <div>
                                <span>Razorpay Payment ID</span>

                                <strong>
                                    {payment?.paymentId || "N/A"}
                                </strong>
                            </div>

                            <div>
                                <span>Razorpay Order ID</span>

                                <strong>
                                    {payment?.gatewayOrderId || "N/A"}
                                </strong>
                            </div>

                            <div>
                                <span>Payment Reference</span>

                                <strong>
                                    {payment?.paymentReference || "N/A"}
                                </strong>
                            </div>

                            <div>
                                <span>Paid Amount</span>

                                <strong>
                                    {payment?.amount != null
                                        ? `${payment.currency || "INR"} ${formatAmount(payment.amount)}`
                                        : "N/A"}
                                </strong>
                            </div>

                            <div>
                                <span>Payment Date</span>

                                <strong>
                                    {formatDate(payment?.paidAt)}
                                </strong>
                            </div>

                        </div>

                    </div>

                </section>

                {/* ACTION BUTTONS */}
                <div className="booking-details-actions">


                    <button
                        type="button"
                        onClick={handleDownloadTicket}
                        disabled={booking.bookingStatus !== "CONFIRMED"}
                    >
                        Download E-Ticket PDF
                    </button>


                    <button onClick={() => navigate("/my-bookings")}>
                        Back to My Bookings
                    </button>

                    <button onClick={() => navigate("/")}>
                        Search Flights
                    </button>

                </div>

            </main>

            {/* FOOTER */}
            <footer className="booking-details-footer">
                © 2026 AirBooking. All rights reserved.
            </footer>

        </div>
    );
}

export default BookingDetails;
