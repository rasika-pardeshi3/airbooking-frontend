
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/PassengerDetails.css";

function PassengerDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const bookingData = location.state;

  const scheduleId = bookingData?.scheduleId;
  const selectedSeats = bookingData?.selectedSeats || [];
  const passengersCount = Number(bookingData?.passengers || 1);

  const [passengers, setPassengers] = useState(
    Array.from({ length: passengersCount }, () => ({
      firstName: "",
      lastName: "",
      age: "",
      gender: "",
      passportNumber: "",
      passengerType: "ADULT"
    }))
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getSeatId = (seat) => {
    if (typeof seat === "number") return seat;
    return seat?.flightSeatId ?? seat?.id;
  };

  if (!bookingData || !scheduleId || selectedSeats.length === 0) {
    return (
      <div className="passenger-page">
        <div className="passenger-container">
          <div className="passenger-form-panel">
            <h2>Booking Details Not Found</h2>
            <p>Please select your flight and seats again.</p>
            <button
              className="passenger-continue-btn"
              onClick={() => navigate("/")}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const updatePassenger = (index, field, value) => {
    setPassengers((previous) =>
      previous.map((passenger, i) =>
        i === index
          ? { ...passenger, [field]: value }
          : passenger
      )
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (passengers.length !== selectedSeats.length) {
      setError("Passenger count and selected seats must match.");
      return;
    }

    const requestPassengers = passengers.map((passenger, index) => ({
      flightSeatId: Number(getSeatId(selectedSeats[index])),
      firstName: passenger.firstName.trim(),
      lastName: passenger.lastName.trim(),
      age: Number(passenger.age),
      gender: passenger.gender,
      passportNumber: passenger.passportNumber.trim() || null,
      passengerType: passenger.passengerType
    }));

    const invalidPassenger = requestPassengers.find(
      (p) =>
        !p.firstName ||
        !p.lastName ||
        !Number.isInteger(p.age) ||
        p.age < 1 ||
        p.age > 120 ||
        !p.gender ||
        !Number.isInteger(p.flightSeatId) ||
        p.flightSeatId <= 0
    );

    if (invalidPassenger) {
      setError("Please enter valid passenger and seat details.");
      return;
    }

    const requestData = {
      scheduleId: Number(scheduleId),
      passengers: requestPassengers
    };

    try {
      setLoading(true);

      const response = await api.post("/api/bookings", requestData);

      navigate("/booking-confirmation", {
        replace: true,
        state: {
          booking: response.data
        }
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Booking failed. Please check seat availability and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="passenger-page">

      {/* NAVBAR */}
      <nav className="passenger-navbar">
        <div className="passenger-container">
          <h2 onClick={() => navigate("/")}>
            AirBooking
          </h2>

          <button onClick={() => navigate("/dashboard")}>
            My Account
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="passenger-hero">
        <div className="passenger-container">
          <span>COMPLETE YOUR BOOKING</span>
          <h1>Passenger Details</h1>
          <p>
            Enter passenger information to continue your booking.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="passenger-main">
        <div className="passenger-container">

          <div className="passenger-layout">

            {/* LEFT PASSENGER FORM */}
            <div className="passenger-form-panel">

              <h2>Traveller Information</h2>

              <p className="passenger-subtitle">
                Please enter the details exactly as they appear on your
                travel documents.
              </p>

              <form onSubmit={handleSubmit}>

                {passengers.map((passenger, index) => (
                  <div className="traveller-card" key={index}>

                    <div className="traveller-heading">
                      <span>♙</span>

                      <div>
                        <h3>Passenger {index + 1}</h3>
                        <p>
                          {passenger.passengerType}
                        </p>
                      </div>
                    </div>

                    <div className="passenger-fields">

                      <div className="passenger-field">
                        <label>FIRST NAME *</label>
                        <input
                          type="text"
                          placeholder="Enter first name"
                          value={passenger.firstName}
                          maxLength={100}
                          required
                          onChange={(e) =>
                            updatePassenger(
                              index,
                              "firstName",
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <div className="passenger-field">
                        <label>LAST NAME *</label>
                        <input
                          type="text"
                          placeholder="Enter last name"
                          value={passenger.lastName}
                          maxLength={100}
                          required
                          onChange={(e) =>
                            updatePassenger(
                              index,
                              "lastName",
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <div className="passenger-field">
                        <label>AGE *</label>
                        <input
                          type="number"
                          placeholder="Enter age"
                          min="1"
                          max="120"
                          value={passenger.age}
                          required
                          onChange={(e) =>
                            updatePassenger(
                              index,
                              "age",
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <div className="passenger-field">
                        <label>GENDER *</label>
                        <select
                          value={passenger.gender}
                          required
                          onChange={(e) =>
                            updatePassenger(
                              index,
                              "gender",
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select Gender</option>
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </div>

                      <div className="passenger-field">
                        <label>PASSENGER TYPE *</label>
                        <select
                          value={passenger.passengerType}
                          required
                          onChange={(e) =>
                            updatePassenger(
                              index,
                              "passengerType",
                              e.target.value
                            )
                          }
                        >
                          <option value="ADULT">Adult</option>
                          <option value="CHILD">Child</option>
                          <option value="INFANT">Infant</option>
                        </select>
                      </div>

                      <div className="passenger-field">
                        <label>PASSPORT NUMBER (OPTIONAL)</label>
                        <input
                          type="text"
                          placeholder="Enter passport number"
                          maxLength={50}
                          value={passenger.passportNumber}
                          onChange={(e) =>
                            updatePassenger(
                              index,
                              "passportNumber",
                              e.target.value
                            )
                          }
                        />
                      </div>

                    </div>
                  </div>
                ))}

                {error && (
                  <div className="booking-error">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="passenger-continue-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Processing Booking..."
                    : "Confirm Booking →"}
                </button>

              </form>
            </div>

            {/* RIGHT BOOKING SUMMARY */}
            <aside className="passenger-summary">

              <h3>Booking Summary</h3>

              <div className="booking-summary-item">
                <span>Schedule ID</span>
                <strong>{scheduleId}</strong>
              </div>

              <div className="booking-summary-item">
                <span>Passengers</span>
                <strong>{passengersCount}</strong>
              </div>

              <div className="booking-summary-item">
                <span>Selected Seats</span>
                <strong>{selectedSeats.length}</strong>
              </div>

              <div className="summary-seats">
                <h4>Selected Seat IDs</h4>
                <p>
                  {selectedSeats.map(getSeatId).join(", ")}
                </p>
              </div>

              <div className="passenger-total">
                <span>Estimated Total</span>
                <h2>
                  ₹{Number(
                    bookingData.totalAmount || 0
                  ).toLocaleString("en-IN")}
                </h2>
              </div>

              <p className="passenger-subtitle">
                Final amount will be calculated by the server using
                database seat prices.
              </p>

            </aside>

          </div>
        </div>
      </main>

    </div>
  );
}

export default PassengerDetails;
