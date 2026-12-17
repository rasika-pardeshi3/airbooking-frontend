
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function PayNowButton({ bookingId }) {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        try {
            setLoading(true);

            // Load Razorpay Checkout
            const loaded = await loadRazorpayScript();

            if (!loaded) {
                alert("Razorpay SDK could not be loaded.");
                return;
            }

            // Create order from backend
            const orderResponse = await api.post(
                `/api/payments/create-order/${bookingId}`
            );

            const order = orderResponse.data;

            const options = {
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "AirBooking",
                description: "Flight Booking Payment",
                order_id: order.orderId,

                handler: async function (response) {
                    try {
                        // Verify payment on backend
                        const verifyResponse = await api.post(
                            "/api/payments/verify",
                            {
                                razorpayOrderId:
                                    response.razorpay_order_id,
                                razorpayPaymentId:
                                    response.razorpay_payment_id,
                                razorpaySignature:
                                    response.razorpay_signature
                            }
                        );

                        if (
                            verifyResponse.data.paymentStatus === "SUCCESS"
                        ) {
                            alert("Payment Successful!");

                            navigate("/dashboard");
                        } else {
                            alert("Payment verification is pending.");
                        }

                    } catch (error) {
                        console.error(error);
                        alert(
                            error.response?.data?.message ||
                            "Payment verification failed."
                        );
                    }
                },

                modal: {
                    ondismiss: function () {
                        console.log("Payment window closed.");
                    }
                },

                theme: {
                    color: "#0d6efd"
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                console.error("Payment failed:", response.error);
                alert(
                    response.error.description ||
                    "Payment failed. Please try again."
                );
            });

            razorpay.open();

        } catch (error) {
            console.error(error);

            alert(
                error.response?.data?.message ||
                "Unable to start payment."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handlePayment}
            disabled={loading}
            className="pay-now-btn"
        >
            {loading ? "Please Wait..." : "Pay Now"}
        </button>
    );
}

export default PayNowButton;
