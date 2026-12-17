
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/AdminDashboard.css";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell
} from "recharts";

const menuItems = [
    { id: "dashboard", icon: "▦", label: "Dashboard" },
    { id: "users", icon: "♙", label: "Manage Users" },
    { id: "flights", icon: "✈", label: "Manage Flights" },
    { id: "airlines", icon: "▤", label: "Manage Airlines" },
    { id: "airports", icon: "⌖", label: "Manage Airports" },
    { id: "aircraft", icon: "▱", label: "Aircraft Management" },
    { id: "aircraftSeats", icon: "▤", label: "Seat Management" },
    { id: "flightSeatInventory", icon: "✈", label: "Flight Seat Inventory" },
    { id: "schedules", icon: "▦", label: "Flight Schedules" },
    { id: "bookings", icon: "▣", label: "Manage Bookings" },
    { id: "payments", icon: "₹", label: "Payments & Refunds" },
    { id: "reports", icon: "▥", label: "Reports & Analytics" },
];

const moduleInfo = {
    users: {
        title: "Manage Users",
        description: "View users and manage their account status.",
        columns: ["User ID", "Full Name", "Email", "Phone", "Status", "Action"],
    },
    flights: {
        title: "Manage Flights",
        description: "Add, update and manage available flights.",
        columns: ["Flight ID", "Flight Number", "Airline", "From", "To", "Status", "Action"],
    },
    airlines: {
        title: "Manage Airlines",
        description: "Manage airline information and status.",
        columns: ["ID", "Airline Name", "Code", "Status", "Action"],
    },
    airports: {
        title: "Manage Airports",
        description: "Manage airport details and associated cities.",
        columns: ["ID", "Airport", "Code", "City", "Action"],
    },
    aircraft: {
        title: "Aircraft & Seats",
        description: "Manage aircraft, seat layouts and seat classes.",
        columns: ["ID", "Aircraft Model", "Airline", "Total Seats", "Status", "Action"],
    },
    aircraftSeats: {
        title: "Seat Management",
        description: "Manage aircraft seats, seat numbers and seat classes.",
        columns: ["ID", "Seat Number", "Class", "Type", "Exit Row"],
    },
    flightSeatInventory: {
        title: "Flight Seat Inventory",
        description: "View flight schedule seats and manage seat inventory.",
        columns: ["ID", "Seat ID", "Status", "Seat Price", "Action"],
    },
    schedules: {
        title: "Flight Schedules",
        description: "Manage departure times, arrival times and schedules.",
        columns: ["Schedule ID", "Flight", "Departure", "Arrival", "Status", "Action"],
    },
    bookings: {
        title: "Manage Bookings",
        description: "View and manage customer flight bookings.",
        columns: ["Booking ID", "PNR", "User ID", "Passengers", "Amount", "Status", "Action"],
    },
    payments: {
        title: "Payments & Refunds",
        description: "Review payment transactions and manage refunds.",
        columns: ["Payment ID", "Booking ID", "Payment ID (Gateway)", "Amount", "Status", "Action"],
    },
    reports: {
        title: "Reports & Analytics",
        description: "Review booking, revenue and flight performance reports.",
        columns: ["Report", "Description", "Data Status"],
    },
};

function AdminDashboard() {
    const navigate = useNavigate();

    const [activeMenu, setActiveMenu] = useState("dashboard");
    const [adminEmail, setAdminEmail] = useState(
        sessionStorage.getItem("email") || "Administrator"
    );
    const [serverMessage, setServerMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);

    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(false);

    const [refundBookingId, setRefundBookingId] = useState("");
    const [refundData, setRefundData] = useState(null);
    const [refundLoading, setRefundLoading] = useState(false);

    const [reportsSummary, setReportsSummary] = useState(null);
    const [monthlyRevenue, setMonthlyRevenue] = useState([]);
    const [bookingStatusReport, setBookingStatusReport] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(false);
    const getLocalDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const today = getLocalDate(new Date());

    const firstDayOfMonth = getLocalDate(
        new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    );

    const [dashboardStartDate, setDashboardStartDate] = useState(firstDayOfMonth);
    const [dashboardEndDate, setDashboardEndDate] = useState(today);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [bookingDetailsLoading, setBookingDetailsLoading] = useState(false);
    const [showBookingDetails, setShowBookingDetails] = useState(false);
    const [flights, setFlights] = useState([]);
    const [flightsLoading, setFlightsLoading] = useState(false);
    const [flightSeats, setFlightSeats] = useState([]);
    const [flightSeatsLoading, setFlightSeatsLoading] = useState(false);
    const [selectedScheduleId, setSelectedScheduleId] = useState("");

    const [schedules, setSchedules] = useState([]);
    const [schedulesLoading, setSchedulesLoading] = useState(false);

    const [showScheduleForm, setShowScheduleForm] = useState(false);
    const [editingScheduleId, setEditingScheduleId] = useState(null);

    const emptySchedule = {
        flightId: "",
        aircraftId: "",
        departureDateTime: "",
        arrivalDateTime: "",
        status: "SCHEDULED"
    };

    const [scheduleForm, setScheduleForm] = useState(emptySchedule);

    const [aircraft, setAircraft] = useState([]);
    const [aircraftLoading, setAircraftLoading] = useState(false);
    const [showAircraftForm, setShowAircraftForm] = useState(false);
    const [editingAircraftId, setEditingAircraftId] = useState(null);

    // AIRCRAFT SEAT STATES
    const [aircraftSeats, setAircraftSeats] = useState([]);
    const [seatsLoading, setSeatsLoading] = useState(false);
    const [selectedAircraftId, setSelectedAircraftId] = useState("");
    const [showSeatForm, setShowSeatForm] = useState(false);
    const [editingSeatId, setEditingSeatId] = useState(null);

    const emptySeat = {
        seatNumber: "",
        seatClass: "ECONOMY",
        seatType: "WINDOW",
        isExitRow: false
    };

    const [seatForm, setSeatForm] = useState(emptySeat);


    const emptyAircraft = {
        airlineId: "",
        model: "",
        registrationNumber: "",
        totalSeats: "",
    };

    const [aircraftForm, setAircraftForm] = useState(emptyAircraft);
    const [airports, setAirports] = useState([]);
    const [airportsLoading, setAirportsLoading] = useState(false);
    const [showAirportForm, setShowAirportForm] = useState(false);
    const [editingAirportId, setEditingAirportId] = useState(null);

    const emptyAirport = {
        cityId: "",
        name: "",
        code: "",
        terminalInfo: "",
    };

    const [airportForm, setAirportForm] = useState(emptyAirport);
    const [airlines, setAirlines] = useState([]);
    const [airlinesLoading, setAirlinesLoading] = useState(false);
    const [showAirlineForm, setShowAirlineForm] = useState(false);
    const [editingAirlineId, setEditingAirlineId] = useState(null);

    const emptyAirline = {
        name: "",
        code: "",
        logoUrl: "",
    };

    const [airlineForm, setAirlineForm] = useState(emptyAirline);
    const [showFlightForm, setShowFlightForm] = useState(false);
    const [editingFlightId, setEditingFlightId] = useState(null);

    const emptyFlight = {
        airlineId: "",
        flightNumber: "",
        departureAirportId: "",
        arrivalAirportId: "",
        durationMinutes: "",
        baseFare: "",
    };

    const [flightForm, setFlightForm] = useState(emptyFlight);

    useEffect(() => {
        let mounted = true;

        const loadAdmin = async () => {
            try {
                const response = await api.get("/api/admin/dashboard");

                if (mounted) {
                    setAdminEmail(response.data.adminEmail || adminEmail);
                    setServerMessage(response.data.message || "Admin access verified.");

                    // Store Dashboard API Data
                    setDashboardData(response.data);
                }
            } catch (error) {
                if (mounted) {
                    setServerMessage(
                        "Unable to load admin information. Please login again if access has expired."
                    );
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };

        loadAdmin();

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        if (activeMenu === "users") {
            loadUsers();
        }

        if (activeMenu === "flights") {
            loadFlights();
        }

        if (activeMenu === "airlines") {
            loadAirlines();
        }
        if (activeMenu === "bookings") {
            loadBookings();
        }
        if (activeMenu === "reports") {
            loadReports();
        }
        if (activeMenu === "dashboard") {
            loadReports();
            loadBookings();
        }
        if (activeMenu === "airports") {
            loadAirports();
        }
        if (activeMenu === "aircraft") {
            loadAircraft();
        }
        if (activeMenu === "aircraftSeats") {
            loadAircraft();
        }


        if (activeMenu === "flightSeatInventory") {
            loadSchedules();
        }

        if (activeMenu === "schedules") {
            loadSchedules();
        }




    }, [activeMenu]);

    const handleLogout = () => {
        sessionStorage.clear();
        navigate("/auth", { replace: true });
    };

    const selectMenu = (id) => {
        setActiveMenu(id);
        setSidebarOpen(false);
    };

    const activeModule = moduleInfo[activeMenu];

    const loadUsers = async () => {
        try {
            setUsersLoading(true);

            const response = await api.get("/api/admin/users");

            setUsers(response.data);
        } catch (error) {
            console.error("Users API Error:", error);
            alert("Unable to load users. Please try again.");
        } finally {
            setUsersLoading(false);
        }
    };

    // DASHBOARD DATE PRESETS
    const applyDashboardPreset = (preset) => {
        const now = new Date();

        const formatDate = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            return `${year}-${month}-${day}`;
        };

        let start = new Date(now);
        let end = new Date(now);

        switch (preset) {
            case "today":
                break;

            case "yesterday":
                start.setDate(start.getDate() - 1);
                end.setDate(end.getDate() - 1);
                break;

            case "last7":
                start.setDate(start.getDate() - 6);
                break;

            case "month":
                start = new Date(now.getFullYear(), now.getMonth(), 1);
                break;

            case "year":
                start = new Date(now.getFullYear(), 0, 1);
                break;

            default:
                return;
        }

        const startDate = formatDate(start);
        const endDate = formatDate(end);

        setDashboardStartDate(startDate);
        setDashboardEndDate(endDate);

        loadReports(startDate, endDate);
    };



    // LOAD REPORTS & ANALYTICS
    const loadReports = async (
        startDate = dashboardStartDate,
        endDate = dashboardEndDate
    ) => {
        try {
            setReportsLoading(true);

            const params = { startDate, endDate };

            const [
                summaryResponse,
                revenueResponse,
                bookingResponse
            ] = await Promise.all([
                api.get("/api/admin/reports/summary", { params }),
                api.get("/api/admin/reports/monthly-revenue", { params }),
                api.get("/api/admin/reports/booking-status", { params })
            ]);

            setReportsSummary(summaryResponse.data);
            setMonthlyRevenue(
                revenueResponse.data.monthlyRevenue || []
            );
            setBookingStatusReport(
                bookingResponse.data.bookingStatus || []
            );

        } catch (error) {
            console.error("Reports API Error:", error);

            setReportsSummary(null);
            setMonthlyRevenue([]);
            setBookingStatusReport([]);

            alert(
                error.response?.data?.message ||
                "Unable to load reports."
            );
        } finally {
            setReportsLoading(false);
        }
    };




    // LOAD ALL BOOKINGS
    const loadBookings = async () => {
        try {
            setBookingsLoading(true);

            const response = await api.get("/api/admin/bookings");

            setBookings(response.data);
        } catch (error) {
            console.error("Bookings API Error:", error);
            setBookings([]);
            alert(
                error.response?.data?.message ||
                "Unable to load bookings."
            );
        } finally {
            setBookingsLoading(false);
        }
    };

    // LOAD BOOKING DETAILS
    const loadBookingDetails = async (bookingId) => {
        try {
            setBookingDetailsLoading(true);
            setShowBookingDetails(true);
            setSelectedBooking(null);

            const response = await api.get(
                `/api/admin/bookings/${bookingId}/details`
            );

            setSelectedBooking(response.data);
        } catch (error) {
            console.error("Booking Details API Error:", error);
            alert(
                error.response?.data?.message ||
                "Unable to load booking details."
            );
            setShowBookingDetails(false);
        } finally {
            setBookingDetailsLoading(false);
        }
    };


    const loadRefundDetails = async () => {
        const bookingId = refundBookingId.trim();

        if (!bookingId || !/^\d+$/.test(bookingId)) {
            alert("Please enter a valid Booking ID.");
            return;
        }

        try {
            setRefundLoading(true);
            setRefundData(null);

            const response = await api.get(
                `/api/admin/bookings/${bookingId}/refunds`
            );

            setRefundData(response.data);

        } catch (error) {
            console.error("Refund Details API Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to load refund details."
            );
        } finally {
            setRefundLoading(false);
        }
    };



    // CANCEL BOOKING
    const handleCancelBooking = async () => {
        if (!selectedBooking) return;

        const reason = window.prompt(
            "Enter cancellation reason:",
            "Cancelled by admin"
        );

        if (reason === null) return;

        if (!reason.trim()) {
            alert("Cancellation reason is required.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to cancel Booking #${selectedBooking.bookingId}?`
        );

        if (!confirmed) return;

        try {
            const response = await api.put(
                `/api/admin/bookings/${selectedBooking.bookingId}/status`,
                {
                    status: "CANCELLED",
                    reason: reason.trim()
                }
            );

            alert(
                response.data.message ||
                "Booking cancellation request submitted."
            );

            await loadBookings();
            await loadBookingDetails(selectedBooking.bookingId);

        } catch (error) {
            console.error("Cancel Booking Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to cancel booking."
            );
        }
    };



    const handleUserStatus = async (userId, currentStatus) => {
        const action = currentStatus === "ACTIVE" ? "deactivate" : "activate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this user?`
        );

        if (!confirmed) return;

        try {
            await api.put(`/api/admin/users/${userId}/${action}`);

            alert(`User ${action}d successfully!`);

            await loadUsers();
        } catch (error) {
            console.error("User Status Update Error:", error);
            alert(
                error.response?.data?.message || "Unable to update user status."
            );
        }
    };


    // LOAD ALL AIRLINES
    const loadAirlines = async () => {
        try {
            setAirlinesLoading(true);
            const response = await api.get("/api/admin/airlines");
            setAirlines(response.data);
        } catch (error) {
            console.error("Airlines API Error:", error);
            alert(error.response?.data?.message || "Unable to load airlines.");
        } finally {
            setAirlinesLoading(false);
        }
    };

    const openAddAirlineForm = () => {
        setEditingAirlineId(null);
        setAirlineForm(emptyAirline);
        setShowAirlineForm(true);
    };

    const openEditAirlineForm = (airline) => {
        setEditingAirlineId(airline.id);
        setAirlineForm({
            name: airline.name ?? "",
            code: airline.code ?? "",
            logoUrl: airline.logoUrl ?? "",
        });
        setShowAirlineForm(true);
    };

    const handleAirlineInput = (event) => {
        const { name, value } = event.target;
        setAirlineForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleAirlineSubmit = async (event) => {
        event.preventDefault();

        const payload = {
            name: airlineForm.name.trim(),
            code: airlineForm.code.trim().toUpperCase(),
            logoUrl: airlineForm.logoUrl.trim(),
        };

        if (!payload.name || !payload.code) {
            alert("Please enter airline name and code.");
            return;
        }

        try {
            if (editingAirlineId) {
                await api.put(
                    `/api/admin/airlines/${editingAirlineId}`,
                    payload
                );
                alert("Airline updated successfully!");
            } else {
                await api.post("/api/admin/airlines", payload);
                alert("Airline added successfully!");
            }

            setShowAirlineForm(false);
            setAirlineForm(emptyAirline);
            setEditingAirlineId(null);
            await loadAirlines();

        } catch (error) {
            console.error("Save Airline Error:", error);
            alert(error.response?.data?.message || "Unable to save airline.");
        }
    };

    const handleDeactivateAirline = async (airlineId) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this airline?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/api/admin/airlines/${airlineId}`);
            alert("Airline deactivated successfully!");
            await loadAirlines();
        } catch (error) {
            console.error("Deactivate Airline Error:", error);
            alert(error.response?.data?.message || "Unable to deactivate airline.");
        }
    };


    // LOAD ALL AIRPORTS
    const loadAirports = async () => {
        try {
            setAirportsLoading(true);

            const response = await api.get("/api/admin/airports");
            setAirports(response.data);

        } catch (error) {
            console.error("Airports API Error:", error);
            alert(error.response?.data?.message || "Unable to load airports.");
        } finally {
            setAirportsLoading(false);
        }
    };

    // OPEN ADD AIRPORT FORM
    const openAddAirportForm = () => {
        setEditingAirportId(null);
        setAirportForm(emptyAirport);
        setShowAirportForm(true);
    };

    // OPEN EDIT AIRPORT FORM
    const openEditAirportForm = (airport) => {
        setEditingAirportId(airport.id);

        setAirportForm({
            cityId: airport.cityId ?? "",
            name: airport.name ?? "",
            code: airport.code ?? "",
            terminalInfo: airport.terminalInfo ?? "",
        });

        setShowAirportForm(true);
    };

    // HANDLE AIRPORT INPUT
    const handleAirportInput = (event) => {
        const { name, value } = event.target;

        setAirportForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // SAVE AIRPORT
    const handleAirportSubmit = async (event) => {
        event.preventDefault();

        const payload = {
            cityId: Number(airportForm.cityId),
            name: airportForm.name.trim(),
            code: airportForm.code.trim().toUpperCase(),
            terminalInfo: airportForm.terminalInfo.trim(),
        };

        if (!payload.cityId || !payload.name || !payload.code) {
            alert("Please fill City ID, Airport Name and Airport Code.");
            return;
        }

        try {
            if (editingAirportId) {
                await api.put(
                    `/api/admin/airports/${editingAirportId}`,
                    payload
                );
                alert("Airport updated successfully!");
            } else {
                await api.post("/api/admin/airports", payload);
                alert("Airport added successfully!");
            }

            setShowAirportForm(false);
            setAirportForm(emptyAirport);
            setEditingAirportId(null);

            await loadAirports();

        } catch (error) {
            console.error("Save Airport Error:", error);
            alert(error.response?.data?.message || "Unable to save airport.");
        }
    };


    // LOAD ALL AIRCRAFT
    const loadAircraft = async () => {
        try {
            setAircraftLoading(true);

            const response = await api.get("/api/admin/aircraft");
            setAircraft(response.data);

        } catch (error) {
            console.error("Aircraft API Error:", error);
            alert(error.response?.data?.message || "Unable to load aircraft.");
        } finally {
            setAircraftLoading(false);
        }
    };


    // LOAD AIRCRAFT SEATS
    const loadAircraftSeats = async (aircraftId) => {
        if (!aircraftId) {
            setAircraftSeats([]);
            return;
        }

        try {
            setSeatsLoading(true);

            const response = await api.get(
                `/api/admin/aircraft-seats/aircraft/${aircraftId}`
            );

            setAircraftSeats(response.data);
        } catch (error) {
            console.error("Error loading aircraft seats:", error);
            alert("Failed to load aircraft seats");
        } finally {
            setSeatsLoading(false);
        }
    };


    // LOAD FLIGHT SEATS
    const loadFlightSeats = async (scheduleId) => {
        if (!scheduleId) {
            setFlightSeats([]);
            return;
        }

        try {
            setFlightSeatsLoading(true);

            const response = await api.get(
                `/api/admin/flight-seats/schedule/${scheduleId}`
            );

            setFlightSeats(response.data);

        } catch (error) {
            console.error("Error loading flight seats:", error);
            setFlightSeats([]);
            alert("Unable to load flight seats.");
        } finally {
            setFlightSeatsLoading(false);
        }
    };

    // UPDATE FLIGHT SEAT PRICE
    const handleUpdateSeatPrice = async (seatId, currentPrice) => {
        const newPrice = window.prompt(
            "Enter new seat price (₹):",
            currentPrice
        );

        if (newPrice === null) return;

        const price = Number(newPrice);

        if (newPrice.trim() === "" || !Number.isFinite(price) || price < 0) {
            alert("Please enter a valid seat price.");
            return;
        }

        try {
            await api.put(
                `/api/admin/flight-seats/${seatId}/price`,
                { seatPrice: price }
            );

            alert("Seat price updated successfully!");

            await loadFlightSeats(selectedScheduleId);

        } catch (error) {
            console.error("Update Seat Price Error:", error);
            alert(
                error.response?.data?.message ||
                "Unable to update seat price."
            );
        }
    };


    // LOAD ALL FLIGHT SCHEDULES
    const loadSchedules = async () => {
        try {
            setSchedulesLoading(true);

            const response = await api.get("/api/admin/schedules");

            setSchedules(response.data);
        } catch (error) {
            console.error("Schedules API Error:", error);
            setSchedules([]);
            alert(
                error.response?.data?.message || "Unable to load schedules."
            );
        } finally {
            setSchedulesLoading(false);
        }
    };

    // OPEN ADD SCHEDULE FORM
    const openAddScheduleForm = () => {
        setEditingScheduleId(null);
        setScheduleForm(emptySchedule);
        setShowScheduleForm(true);
    };

    // OPEN EDIT SCHEDULE FORM
    const openEditScheduleForm = (schedule) => {
        setEditingScheduleId(schedule.id);

        setScheduleForm({
            flightId: schedule.flightId ?? "",
            aircraftId: schedule.aircraftId ?? "",
            departureDateTime: schedule.departureDateTime?.slice(0, 16) ?? "",
            arrivalDateTime: schedule.arrivalDateTime?.slice(0, 16) ?? "",
            status: schedule.status ?? "SCHEDULED"
        });

        setShowScheduleForm(true);
    };

    // HANDLE SCHEDULE INPUT
    const handleScheduleInput = (event) => {
        const { name, value } = event.target;

        setScheduleForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // SAVE FLIGHT SCHEDULE
    const handleScheduleSubmit = async (event) => {
        event.preventDefault();

        const payload = {
            flightId: Number(scheduleForm.flightId),
            aircraftId: Number(scheduleForm.aircraftId),
            departureDateTime: scheduleForm.departureDateTime,
            arrivalDateTime: scheduleForm.arrivalDateTime,
            status: scheduleForm.status
        };

        if (
            !payload.flightId ||
            !payload.aircraftId ||
            !payload.departureDateTime ||
            !payload.arrivalDateTime
        ) {
            alert("Please fill all schedule details.");
            return;
        }

        if (
            new Date(payload.arrivalDateTime) <=
            new Date(payload.departureDateTime)
        ) {
            alert("Arrival time must be after departure time.");
            return;
        }

        try {
            if (editingScheduleId) {
                await api.put(
                    `/api/admin/schedules/${editingScheduleId}`,
                    payload
                );
                alert("Schedule updated successfully!");
            } else {
                await api.post("/api/admin/schedules", payload);
                alert("Schedule added successfully!");
            }

            setShowScheduleForm(false);
            setScheduleForm(emptySchedule);
            setEditingScheduleId(null);

            await loadSchedules();

        } catch (error) {
            console.error("Save Schedule Error:", error);
            alert(
                error.response?.data?.message ||
                error.response?.data ||
                "Unable to save schedule."
            );
        }
    };



    // OPEN ADD SEAT FORM
    const openAddSeatForm = () => {
        if (!selectedAircraftId) {
            alert("Please select an aircraft first.");
            return;
        }

        setEditingSeatId(null);
        setSeatForm(emptySeat);
        setShowSeatForm(true);
    };

    // OPEN EDIT SEAT FORM
    const openEditSeatForm = (seat) => {
        setEditingSeatId(seat.id);

        setSeatForm({
            seatNumber: seat.seatNumber ?? "",
            seatClass: seat.seatClass ?? "ECONOMY",
            seatType: seat.seatType ?? "WINDOW",
            isExitRow: seat.isExitRow ?? false
        });

        setShowSeatForm(true);
    };

    // HANDLE SEAT INPUT
    const handleSeatInput = (event) => {
        const { name, value, type, checked } = event.target;

        setSeatForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // SAVE SEAT
    const handleSeatSubmit = async (event) => {
        event.preventDefault();

        const payload = {
            aircraftId: Number(selectedAircraftId),
            seatNumber: seatForm.seatNumber.trim().toUpperCase(),
            seatClass: seatForm.seatClass,
            seatType: seatForm.seatType,
            isExitRow: seatForm.isExitRow
        };

        if (!payload.aircraftId || !payload.seatNumber) {
            alert("Please select aircraft and enter seat number.");
            return;
        }

        try {
            if (editingSeatId) {
                await api.put(
                    `/api/admin/aircraft-seats/${editingSeatId}`,
                    payload
                );
                alert("Seat updated successfully!");
            } else {
                await api.post("/api/admin/aircraft-seats", payload);
                alert("Seat added successfully!");
            }

            setShowSeatForm(false);
            setSeatForm(emptySeat);
            setEditingSeatId(null);

            await loadAircraftSeats(selectedAircraftId);

        } catch (error) {
            console.error("Save Seat Error:", error);
            alert(
                error.response?.data?.message || "Unable to save seat."
            );
        }
    };



    // OPEN ADD AIRCRAFT FORM
    const openAddAircraftForm = () => {
        setEditingAircraftId(null);
        setAircraftForm(emptyAircraft);
        setShowAircraftForm(true);
    };

    // OPEN EDIT AIRCRAFT FORM
    const openEditAircraftForm = (item) => {
        setEditingAircraftId(item.id);

        setAircraftForm({
            airlineId: item.airlineId ?? "",
            model: item.model ?? "",
            registrationNumber: item.registrationNumber ?? "",
            totalSeats: item.totalSeats ?? "",
        });

        setShowAircraftForm(true);
    };

    // HANDLE AIRCRAFT INPUT
    const handleAircraftInput = (event) => {
        const { name, value } = event.target;

        setAircraftForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // SAVE AIRCRAFT
    const handleAircraftSubmit = async (event) => {
        event.preventDefault();

        const payload = {
            airlineId: Number(aircraftForm.airlineId),
            model: aircraftForm.model.trim(),
            registrationNumber: aircraftForm.registrationNumber.trim().toUpperCase(),
            totalSeats: Number(aircraftForm.totalSeats),
        };

        if (
            !payload.airlineId ||
            !payload.model ||
            !payload.registrationNumber ||
            !payload.totalSeats ||
            payload.totalSeats <= 0
        ) {
            alert("Please fill all aircraft details correctly.");
            return;
        }

        try {
            if (editingAircraftId) {
                await api.put(
                    `/api/admin/aircraft/${editingAircraftId}`,
                    payload
                );
                alert("Aircraft updated successfully!");
            } else {
                await api.post("/api/admin/aircraft", payload);
                alert("Aircraft added successfully!");
            }

            setShowAircraftForm(false);
            setAircraftForm(emptyAircraft);
            setEditingAircraftId(null);

            await loadAircraft();

        } catch (error) {
            console.error("Save Aircraft Error:", error);
            alert(error.response?.data?.message || "Unable to save aircraft.");
        }
    };

    // DEACTIVATE AIRCRAFT
    const handleDeactivateAircraft = async (aircraftId) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this aircraft?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/api/admin/aircraft/${aircraftId}`);
            alert("Aircraft deactivated successfully!");
            await loadAircraft();
        } catch (error) {
            console.error("Deactivate Aircraft Error:", error);
            alert(error.response?.data?.message || "Unable to deactivate aircraft.");
        }
    };





    // LOAD ALL FLIGHTS
    const loadFlights = async () => {
        try {
            setFlightsLoading(true);

            const response = await api.get("/api/admin/flights");
            setFlights(response.data);
        } catch (error) {
            console.error("Flights API Error:", error);
            alert("Unable to load flights.");
        } finally {
            setFlightsLoading(false);
        }
    };

    // OPEN ADD FLIGHT FORM
    const openAddFlightForm = () => {
        setEditingFlightId(null);
        setFlightForm(emptyFlight);
        setShowFlightForm(true);
    };

    // OPEN EDIT FLIGHT FORM
    const openEditFlightForm = (flight) => {
        setEditingFlightId(flight.id);

        setFlightForm({
            airlineId: flight.airlineId ?? "",
            flightNumber: flight.flightNumber ?? "",
            departureAirportId: flight.departureAirportId ?? "",
            arrivalAirportId: flight.arrivalAirportId ?? "",
            durationMinutes: flight.durationMinutes ?? "",
            baseFare: flight.baseFare ?? "",
        });

        setShowFlightForm(true);
    };

    // HANDLE FORM INPUTS
    const handleFlightInput = (event) => {
        const { name, value } = event.target;

        setFlightForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // SAVE FLIGHT
    const handleFlightSubmit = async (event) => {
        event.preventDefault();

        const payload = {
            airlineId: Number(flightForm.airlineId),
            flightNumber: flightForm.flightNumber.trim(),
            departureAirportId: Number(flightForm.departureAirportId),
            arrivalAirportId: Number(flightForm.arrivalAirportId),
            durationMinutes: Number(flightForm.durationMinutes),
            baseFare: Number(flightForm.baseFare),
        };

        if (
            !payload.airlineId ||
            !payload.flightNumber ||
            !payload.departureAirportId ||
            !payload.arrivalAirportId ||
            !payload.durationMinutes ||
            !payload.baseFare
        ) {
            alert("Please fill all flight details.");
            return;
        }

        try {
            if (editingFlightId) {
                await api.put(
                    `/api/admin/flights/${editingFlightId}`,
                    payload
                );
                alert("Flight updated successfully!");
            } else {
                await api.post("/api/admin/flights", payload);
                alert("Flight added successfully!");
            }

            setShowFlightForm(false);
            setFlightForm(emptyFlight);
            setEditingFlightId(null);

            await loadFlights();
        } catch (error) {
            console.error("Save Flight Error:", error);
            alert(
                error.response?.data?.message || "Unable to save flight."
            );
        }
    };

    // DEACTIVATE FLIGHT
    const handleDeactivateFlight = async (flightId) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this flight?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/api/admin/flights/${flightId}`);
            alert("Flight deactivated successfully!");
            await loadFlights();
        } catch (error) {
            console.error("Deactivate Flight Error:", error);
            alert(
                error.response?.data?.message || "Unable to deactivate flight."
            );
        }
    };

    return (
        <div className="admin-layout">

            {sidebarOpen && (
                <div
                    className="admin-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="admin-brand">
                    <span className="admin-brand-icon">✈</span>
                    <span>AirBooking</span>
                    <button
                        className="sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                    >
                        ×
                    </button>
                </div>

                <div className="sidebar-section-label">MAIN MENU</div>

                <nav className="admin-menu">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            className={`admin-menu-item ${activeMenu === item.id ? "active" : ""
                                }`}
                            onClick={() => selectMenu(item.id)}
                        >
                            <span className="menu-icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="admin-sidebar-help">
                        <span>ⓘ</span>
                        <div>
                            <strong>AirBooking Admin</strong>
                            <small>Management Panel</small>
                        </div>
                    </div>

                    <button className="admin-logout" onClick={handleLogout}>
                        ↪ Logout
                    </button>
                </div>

            </aside>

            <main className="admin-main">

                <header className="admin-topbar">

                    <button
                        className="mobile-menu-button"
                        onClick={() => setSidebarOpen(true)}
                    >
                        ☰
                    </button>

                    <div className="admin-breadcrumb">
                        Pages <span>/</span> <strong>
                            {menuItems.find((item) => item.id === activeMenu)?.label}
                        </strong>
                    </div>

                    <div className="admin-topbar-right">
                        <div className="admin-search">
                            <span>⌕</span>
                            <input placeholder="Search..." disabled />
                        </div>

                        <div className="admin-profile">
                            <div className="admin-avatar">A</div>
                            <div className="admin-profile-info">
                                <strong>Administrator</strong>
                                <small>{adminEmail}</small>
                            </div>
                            <span className="admin-role-badge">ADMIN</span>
                        </div>
                    </div>

                </header>

                <div className="admin-content">

                    {activeMenu === "dashboard" ? (
                        <>

                            <div className="admin-page-heading">
                                <div className="dashboard-heading-content">
                                    <span className="admin-eyebrow">OVERVIEW</span>

                                    <h1>Dashboard Overview</h1>

                                    <div className="dashboard-subtitle-filter-row">

                                        <p className="dashboard-overview-subtitle">
                                            Welcome to your AirBooking management dashboard.
                                        </p>

                                        {/* DASHBOARD DATE FILTER */}
                                        <div className="date-filter-container">

                                            <div className="date-preset-buttons">
                                                <button onClick={() => applyDashboardPreset("today")}>
                                                    Today
                                                </button>

                                                <button onClick={() => applyDashboardPreset("yesterday")}>
                                                    Yesterday
                                                </button>

                                                <button onClick={() => applyDashboardPreset("last7")}>
                                                    Last 7 Days
                                                </button>

                                                <button onClick={() => applyDashboardPreset("month")}>
                                                    This Month
                                                </button>

                                                <button onClick={() => applyDashboardPreset("year")}>
                                                    This Year
                                                </button>
                                            </div>

                                            <div>
                                                <label>From Date</label>
                                                <input
                                                    type="date"
                                                    value={dashboardStartDate}
                                                    max={dashboardEndDate}
                                                    onChange={(e) => setDashboardStartDate(e.target.value)}
                                                />
                                            </div>

                                            <div>
                                                <label>To Date</label>
                                                <input
                                                    type="date"
                                                    value={dashboardEndDate}
                                                    min={dashboardStartDate}
                                                    onChange={(e) => setDashboardEndDate(e.target.value)}
                                                />
                                            </div>

                                            <button
                                                onClick={() => loadReports(dashboardStartDate, dashboardEndDate)}
                                                disabled={reportsLoading}
                                            >
                                                {reportsLoading ? "Loading..." : "Apply Filter"}
                                            </button>

                                        </div>
                                    </div>
                                </div>

                                <div className="admin-date">
                                    {new Date().toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </div>
                            </div>


                            <div className="admin-welcome">
                                <div>
                                    <span>ADMINISTRATOR PANEL</span>
                                    <h2>Welcome back!</h2>
                                    <p>{loading ? "Checking admin access..." : serverMessage}</p>
                                </div>
                                <div className="welcome-plane">✈</div>
                            </div>


                            <div className="admin-stats-grid">
                                {[
                                    {
                                        label: "Total Users",
                                        icon: "♙",
                                        color: "blue",
                                        value: dashboardData?.totalUsers ?? "—",
                                    },
                                    {
                                        label: "Total Bookings",
                                        icon: "▣",
                                        color: "purple",
                                        value: dashboardData?.totalBookings ?? "—",
                                    },
                                    {
                                        label: "Total Flights",
                                        icon: "✈",
                                        color: "orange",
                                        value: dashboardData?.totalFlights ?? "—",
                                    },
                                    {
                                        label: "Total Revenue",
                                        icon: "₹",
                                        color: "green",
                                        value: dashboardData
                                            ? `₹${Number(dashboardData.totalRevenue).toLocaleString("en-IN")}`
                                            : "—",
                                    },
                                ].map((stat) => (
                                    <div className="admin-stat-card" key={stat.label}>
                                        <div className={`stat-icon ${stat.color}`}>
                                            {stat.icon}
                                        </div>
                                        <div>
                                            <p>{stat.label}</p>
                                            <h2>{stat.value}</h2>
                                            <small>Live database data</small>
                                        </div>
                                    </div>
                                ))}
                            </div>


                            <div className="admin-dashboard-grid">

                                <section className="admin-panel sales-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h2>Booking & Revenue Performance</h2>
                                            <p>Performance analytics will appear here.</p>
                                        </div>
                                        <span className="panel-tag">Analytics</span>
                                    </div>


                                    <div className="dashboard-revenue-chart">
                                        {reportsLoading ? (
                                            <p className="chart-message">Loading revenue data...</p>
                                        ) : monthlyRevenue.length > 0 ? (
                                            <>
                                                <div className="dashboard-chart-summary">
                                                    <span>Monthly Revenue</span>
                                                    <strong>
                                                        ₹{Number(reportsSummary?.totalRevenue || 0).toLocaleString("en-IN")}
                                                    </strong>
                                                </div>

                                                <div className="dashboard-bar-chart">
                                                    {monthlyRevenue.map((item, index) => {
                                                        const revenue = Number(item.revenue || 0);
                                                        const maxRevenue = Math.max(
                                                            ...monthlyRevenue.map((entry) =>
                                                                Number(entry.revenue || 0)
                                                            ),
                                                            1
                                                        );
                                                        const height = Math.max(
                                                            (revenue / maxRevenue) * 100,
                                                            3
                                                        );

                                                        return (
                                                            <div className="dashboard-bar-item" key={item.month || index}>
                                                                <span className="dashboard-bar-value">
                                                                    ₹{revenue.toLocaleString("en-IN")}
                                                                </span>

                                                                <div className="dashboard-bar-track">
                                                                    <div
                                                                        className="dashboard-bar"
                                                                        style={{ height: `${height}%` }}
                                                                        title={`Revenue: ₹${revenue.toLocaleString("en-IN")}`}
                                                                    />
                                                                </div>

                                                                <span className="dashboard-bar-label">
                                                                    {item.month}
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </>
                                        ) : (
                                            <p className="chart-message">No monthly revenue data available yet.</p>
                                        )}
                                    </div>

                                </section>

                                <section className="admin-panel quick-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h2>Quick Management</h2>
                                            <p>Navigate to admin modules.</p>
                                        </div>
                                    </div>

                                    {[
                                        ["users", "Manage Users", "♙"],
                                        ["flights", "Manage Flights", "✈"],
                                        ["bookings", "Manage Bookings", "▣"],
                                        ["payments", "Payments & Refunds", "₹"],
                                    ].map(([id, label, icon]) => (
                                        <button
                                            className="quick-link"
                                            key={id}
                                            onClick={() => selectMenu(id)}
                                        >
                                            <span>{icon}</span>
                                            {label}
                                            <b>→</b>
                                        </button>
                                    ))}
                                </section>

                            </div>

                            <section className="admin-panel recent-panel">
                                <div className="panel-heading">
                                    <div>
                                        <h2>Recent Bookings</h2>
                                        <p>Latest customer booking activity.</p>
                                    </div>
                                    <button
                                        className="outline-button"
                                        onClick={() => selectMenu("bookings")}
                                    >
                                        View All
                                    </button>
                                </div>


                                <div className="recent-bookings-table-wrapper">
                                    {bookingsLoading ? (
                                        <div className="admin-empty-state">
                                            Loading bookings...
                                        </div>
                                    ) : bookings.length > 0 ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    <th>Booking ID</th>
                                                    <th>PNR</th>
                                                    <th>User ID</th>
                                                    <th>Passengers</th>
                                                    <th>Amount</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {bookings.slice(0, 5).map((booking) => (
                                                    <tr key={booking.id}>
                                                        <td>#{booking.id}</td>
                                                        <td>{booking.pnr || "—"}</td>
                                                        <td>{booking.userId ?? "—"}</td>
                                                        <td>{booking.totalPassengers ?? 0}</td>
                                                        <td>
                                                            ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
                                                        </td>
                                                        <td>
                                                            <span className={`booking-status ${booking.bookingStatus?.toLowerCase()}`}>
                                                                {booking.bookingStatus || "UNKNOWN"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="admin-empty-state">
                                            No booking records found.
                                        </div>
                                    )}
                                </div>

                            </section>
                        </>
                    ) : (
                        <section className="admin-module-page">

                            <div className="admin-page-heading">
                                <div>
                                    <span className="admin-eyebrow">MANAGEMENT</span>
                                    <h1>{activeModule.title}</h1>
                                    <p>{activeModule.description}</p>
                                </div>
                            </div>

                            <div className="admin-panel module-panel">

                                <div className="panel-heading">
                                    <div>
                                        <h2>{activeModule.title}</h2>
                                        <p>Admin management workspace</p>
                                    </div>
                                </div>

                                {activeMenu === "reports" && (
                                    <div className="reports-dashboard">

                                        {reportsLoading ? (
                                            <p>Loading reports...</p>
                                        ) : reportsSummary ? (
                                            <>
                                                <div className="admin-stat-grid">

                                                    <div className="admin-stat-card">
                                                        <div className="stat-icon">▣</div>
                                                        <div>
                                                            <p>Total Bookings</p>
                                                            <h2>{reportsSummary.totalBookings}</h2>
                                                        </div>
                                                    </div>

                                                    <div className="admin-stat-card">
                                                        <div className="stat-icon">✓</div>
                                                        <div>
                                                            <p>Confirmed Bookings</p>
                                                            <h2>{reportsSummary.confirmedBookings}</h2>
                                                        </div>
                                                    </div>

                                                    <div className="admin-stat-card">
                                                        <div className="stat-icon">◷</div>
                                                        <div>
                                                            <p>Pending Bookings</p>
                                                            <h2>{reportsSummary.pendingBookings}</h2>
                                                        </div>
                                                    </div>

                                                    <div className="admin-stat-card">
                                                        <div className="stat-icon">₹</div>
                                                        <div>
                                                            <p>Total Revenue</p>
                                                            <h2>
                                                                ₹{Number(reportsSummary.totalRevenue || 0)
                                                                    .toLocaleString("en-IN")}
                                                            </h2>
                                                        </div>
                                                    </div>

                                                </div>

                                                {/* REPORT ANALYTICS CHARTS */}
                                                <div className="reports-chart-grid">

                                                    {/* MONTHLY REVENUE LINE CHART */}
                                                    <section className="reports-chart-card">
                                                        <div className="panel-heading">
                                                            <div>
                                                                <h2>Revenue Growth Trend</h2>
                                                                <p>Monthly revenue performance</p>
                                                            </div>
                                                            <span className="panel-tag">TREND</span>
                                                        </div>

                                                        <ResponsiveContainer width="100%" height={280}>
                                                            <LineChart data={monthlyRevenue}>
                                                                <CartesianGrid
                                                                    strokeDasharray="3 3"
                                                                    vertical={false}
                                                                    stroke="#e8edf5"
                                                                />
                                                                <XAxis dataKey="month" />
                                                                <YAxis />
                                                                <Tooltip
                                                                    formatter={(value) =>
                                                                        `₹${Number(value).toLocaleString("en-IN")}`
                                                                    }
                                                                />
                                                                <Legend />
                                                                <Line
                                                                    type="monotone"
                                                                    dataKey="revenue"
                                                                    name="Revenue"
                                                                    stroke="#6366f1"
                                                                    strokeWidth={4}
                                                                    dot={{ r: 5, fill: "#6366f1" }}
                                                                    activeDot={{ r: 8 }}
                                                                />
                                                            </LineChart>
                                                        </ResponsiveContainer>
                                                    </section>

                                                    {/* BOOKING STATUS DOUGHNUT CHART */}
                                                    <section className="reports-chart-card">
                                                        <div className="panel-heading">
                                                            <div>
                                                                <h2>Booking Distribution</h2>
                                                                <p>Bookings by current status</p>
                                                            </div>
                                                            <span className="panel-tag">STATUS</span>
                                                        </div>

                                                        <ResponsiveContainer width="100%" height={280}>
                                                            <PieChart>
                                                                <Pie
                                                                    data={bookingStatusReport}
                                                                    dataKey="count"
                                                                    nameKey="status"
                                                                    cx="50%"
                                                                    cy="50%"
                                                                    innerRadius={65}
                                                                    outerRadius={100}
                                                                    paddingAngle={5}
                                                                    label
                                                                >
                                                                    {bookingStatusReport.map((item, index) => (
                                                                        <Cell
                                                                            key={item.status}
                                                                            fill={
                                                                                ["#16a34a", "#f59e0b", "#ef4444"][index % 3]
                                                                            }
                                                                        />
                                                                    ))}
                                                                </Pie>

                                                                <Tooltip />
                                                                <Legend />
                                                            </PieChart>
                                                        </ResponsiveContainer>
                                                    </section>

                                                    {/* MONTHLY REVENUE BAR CHART */}
                                                    <section className="reports-chart-card reports-chart-wide">
                                                        <div className="panel-heading">
                                                            <div>
                                                                <h2>Monthly Revenue Comparison</h2>
                                                                <p>Compare successful payment revenue month by month</p>
                                                            </div>
                                                            <span className="panel-tag">REVENUE</span>
                                                        </div>

                                                        <ResponsiveContainer width="100%" height={300}>
                                                            <BarChart data={monthlyRevenue}>
                                                                <CartesianGrid
                                                                    strokeDasharray="3 3"
                                                                    vertical={false}
                                                                    stroke="#e8edf5"
                                                                />
                                                                <XAxis dataKey="month" />
                                                                <YAxis />
                                                                <Tooltip
                                                                    formatter={(value) =>
                                                                        `₹${Number(value).toLocaleString("en-IN")}`
                                                                    }
                                                                />
                                                                <Legend />
                                                                <Bar
                                                                    dataKey="revenue"
                                                                    name="Monthly Revenue"
                                                                    fill="#0ea5e9"
                                                                    radius={[8, 8, 0, 0]}
                                                                    barSize={45}
                                                                />
                                                            </BarChart>
                                                        </ResponsiveContainer>
                                                    </section>

                                                </div>

                                                <section className="admin-panel">
                                                    <div className="panel-heading">
                                                        <div>
                                                            <h2>Monthly Revenue Report</h2>
                                                            <p>Successful payment revenue by month.</p>
                                                        </div>
                                                    </div>

                                                    <table className="admin-table">
                                                        <thead>
                                                            <tr>
                                                                <th>Month</th>
                                                                <th>Revenue</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {monthlyRevenue.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan={2} className="empty-table-cell">
                                                                        No revenue data available.
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                monthlyRevenue.map((item, index) => (
                                                                    <tr key={`${item.month}-${index}`}>
                                                                        <td>{item.month}</td>
                                                                        <td>
                                                                            ₹{Number(item.revenue || 0)
                                                                                .toLocaleString("en-IN")}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </section>

                                                <section className="admin-panel">
                                                    <div className="panel-heading">
                                                        <div>
                                                            <h2>Booking Status Report</h2>
                                                            <p>Bookings grouped by current status.</p>
                                                        </div>
                                                    </div>

                                                    <table className="admin-table">
                                                        <thead>
                                                            <tr>
                                                                <th>Booking Status</th>
                                                                <th>Total Bookings</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {bookingStatusReport.map((item) => (
                                                                <tr key={item.status}>
                                                                    <td>{item.status}</td>
                                                                    <td>{item.count}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </section>
                                            </>
                                        ) : (
                                            <p>Reports data unavailable.</p>
                                        )}

                                    </div>
                                )}

                                {activeMenu === "flights" && (
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={openAddFlightForm}
                                    >
                                        + Add New Flight
                                    </button>
                                )}


                                {activeMenu === "airlines" && (
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={openAddAirlineForm}
                                    >
                                        + Add New Airline
                                    </button>
                                )}

                                {activeMenu === "airlines" && showAirlineForm && (
                                    <form
                                        className="flight-admin-form"
                                        onSubmit={handleAirlineSubmit}
                                    >
                                        <h3>{editingAirlineId ? "Edit Airline" : "Add New Airline"}</h3>

                                        <div className="flight-form-grid">
                                            <input
                                                name="name"
                                                placeholder="Airline Name (e.g. Air India)"
                                                value={airlineForm.name}
                                                onChange={handleAirlineInput}
                                                required
                                            />

                                            <input
                                                name="code"
                                                placeholder="Airline Code (e.g. AI)"
                                                maxLength="10"
                                                value={airlineForm.code}
                                                onChange={handleAirlineInput}
                                                required
                                            />

                                            <input
                                                name="logoUrl"
                                                type="url"
                                                placeholder="Logo URL (optional)"
                                                value={airlineForm.logoUrl}
                                                onChange={handleAirlineInput}
                                            />
                                        </div>

                                        <div className="flight-form-actions">
                                            <button type="submit" className="outline-button">
                                                {editingAirlineId ? "Update Airline" : "Save Airline"}
                                            </button>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => setShowAirlineForm(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}


                                {activeMenu === "aircraft" && (
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={openAddAircraftForm}
                                    >
                                        + Add New Aircraft
                                    </button>
                                )}


                                {activeMenu === "aircraftSeats" && (
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={openAddSeatForm}
                                    >
                                        + Add New Seat
                                    </button>
                                )}

                                {activeMenu === "schedules" && (
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={openAddScheduleForm}
                                    >
                                        + Add New Schedule
                                    </button>
                                )}


                                {activeMenu === "aircraft" && showAircraftForm && (
                                    <form
                                        className="flight-admin-form"
                                        onSubmit={handleAircraftSubmit}
                                    >
                                        <h3>{editingAircraftId ? "Edit Aircraft" : "Add New Aircraft"}</h3>

                                        <div className="flight-form-grid">
                                            <input
                                                name="airlineId"
                                                type="number"
                                                min="1"
                                                placeholder="Airline ID"
                                                value={aircraftForm.airlineId}
                                                onChange={handleAircraftInput}
                                                required
                                            />

                                            <input
                                                name="model"
                                                placeholder="Aircraft Model (e.g. Airbus A320)"
                                                value={aircraftForm.model}
                                                onChange={handleAircraftInput}
                                                required
                                            />

                                            <input
                                                name="registrationNumber"
                                                placeholder="Registration Number"
                                                value={aircraftForm.registrationNumber}
                                                onChange={handleAircraftInput}
                                                required
                                            />

                                            <input
                                                name="totalSeats"
                                                type="number"
                                                min="1"
                                                placeholder="Total Seats"
                                                value={aircraftForm.totalSeats}
                                                onChange={handleAircraftInput}
                                                required
                                            />
                                        </div>

                                        <div className="flight-form-actions">
                                            <button type="submit" className="outline-button">
                                                {editingAircraftId ? "Update Aircraft" : "Save Aircraft"}
                                            </button>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => setShowAircraftForm(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {activeMenu === "airports" && (
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={openAddAirportForm}
                                    >
                                        + Add New Airport
                                    </button>
                                )}

                                {activeMenu === "airports" && showAirportForm && (
                                    <form
                                        className="flight-admin-form"
                                        onSubmit={handleAirportSubmit}
                                    >
                                        <h3>{editingAirportId ? "Edit Airport" : "Add New Airport"}</h3>

                                        <div className="flight-form-grid">
                                            <input
                                                name="cityId"
                                                type="number"
                                                min="1"
                                                placeholder="City ID"
                                                value={airportForm.cityId}
                                                onChange={handleAirportInput}
                                                required
                                            />

                                            <input
                                                name="name"
                                                placeholder="Airport Name"
                                                value={airportForm.name}
                                                onChange={handleAirportInput}
                                                required
                                            />

                                            <input
                                                name="code"
                                                placeholder="Airport Code (e.g. PNQ)"
                                                maxLength="10"
                                                value={airportForm.code}
                                                onChange={handleAirportInput}
                                                required
                                            />

                                            <input
                                                name="terminalInfo"
                                                placeholder="Terminal Information (optional)"
                                                value={airportForm.terminalInfo}
                                                onChange={handleAirportInput}
                                            />
                                        </div>

                                        <div className="flight-form-actions">
                                            <button type="submit" className="outline-button">
                                                {editingAirportId ? "Update Airport" : "Save Airport"}
                                            </button>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => setShowAirportForm(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}



                                {activeMenu === "flights" && showFlightForm && (
                                    <form className="flight-admin-form" onSubmit={handleFlightSubmit}>
                                        <h3>{editingFlightId ? "Edit Flight" : "Add New Flight"}</h3>

                                        <div className="flight-form-grid">
                                            <input
                                                name="airlineId"
                                                type="number"
                                                placeholder="Airline ID"
                                                value={flightForm.airlineId}
                                                onChange={handleFlightInput}
                                                required
                                            />

                                            <input
                                                name="flightNumber"
                                                placeholder="Flight Number (e.g. AI101)"
                                                value={flightForm.flightNumber}
                                                onChange={handleFlightInput}
                                                required
                                            />

                                            <input
                                                name="departureAirportId"
                                                type="number"
                                                placeholder="Departure Airport ID"
                                                value={flightForm.departureAirportId}
                                                onChange={handleFlightInput}
                                                required
                                            />

                                            <input
                                                name="arrivalAirportId"
                                                type="number"
                                                placeholder="Arrival Airport ID"
                                                value={flightForm.arrivalAirportId}
                                                onChange={handleFlightInput}
                                                required
                                            />

                                            <input
                                                name="durationMinutes"
                                                type="number"
                                                min="1"
                                                placeholder="Duration (Minutes)"
                                                value={flightForm.durationMinutes}
                                                onChange={handleFlightInput}
                                                required
                                            />

                                            <input
                                                name="baseFare"
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                placeholder="Base Fare (₹)"
                                                value={flightForm.baseFare}
                                                onChange={handleFlightInput}
                                                required
                                            />
                                        </div>

                                        <div className="flight-form-actions">
                                            <button type="submit" className="outline-button">
                                                {editingFlightId ? "Update Flight" : "Save Flight"}
                                            </button>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => setShowFlightForm(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}


                                {activeMenu === "aircraftSeats" && (
                                    <div className="flight-admin-form">
                                        <div className="flight-form-grid">
                                            <div>
                                                <label>Select Aircraft</label>
                                                <select
                                                    value={selectedAircraftId}
                                                    onChange={(e) => {
                                                        const id = e.target.value;
                                                        setSelectedAircraftId(id);
                                                        loadAircraftSeats(id);
                                                    }}
                                                >
                                                    <option value="">Select Aircraft</option>

                                                    {aircraft.map((item) => (
                                                        <option key={item.id} value={item.id}>
                                                            {item.model} - {item.registrationNumber}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                )}


                                {activeMenu === "aircraftSeats" && showSeatForm && (
                                    <form
                                        className="flight-admin-form"
                                        onSubmit={handleSeatSubmit}
                                    >
                                        <h3>{editingSeatId ? "Edit Seat" : "Add New Seat"}</h3>

                                        <div className="flight-form-grid">
                                            <input
                                                name="seatNumber"
                                                placeholder="Seat Number (e.g. 1A)"
                                                value={seatForm.seatNumber}
                                                onChange={handleSeatInput}
                                                required
                                            />

                                            <select
                                                name="seatClass"
                                                value={seatForm.seatClass}
                                                onChange={handleSeatInput}
                                            >
                                                <option value="ECONOMY">ECONOMY</option>
                                                <option value="BUSINESS">BUSINESS</option>
                                            </select>

                                            <select
                                                name="seatType"
                                                value={seatForm.seatType}
                                                onChange={handleSeatInput}
                                            >
                                                <option value="WINDOW">WINDOW</option>
                                                <option value="AISLE">AISLE</option>
                                                <option value="MIDDLE">MIDDLE</option>
                                            </select>

                                            <label>
                                                <input
                                                    type="checkbox"
                                                    name="isExitRow"
                                                    checked={seatForm.isExitRow}
                                                    onChange={handleSeatInput}
                                                />
                                                Exit Row
                                            </label>
                                        </div>

                                        <div className="flight-form-actions">
                                            <button type="submit" className="outline-button">
                                                {editingSeatId ? "Update Seat" : "Save Seat"}
                                            </button>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => setShowSeatForm(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}


                                {activeMenu === "flightSeatInventory" && (
                                    <div className="flight-admin-form">
                                        <div className="flight-form-grid">
                                            <div>
                                                <label>Select Flight Schedule</label>

                                                <select
                                                    value={selectedScheduleId}
                                                    onChange={(e) => {
                                                        const id = e.target.value;
                                                        setSelectedScheduleId(id);
                                                        loadFlightSeats(id);
                                                    }}
                                                >
                                                    <option value="">
                                                        Select Flight Schedule
                                                    </option>

                                                    {schedules.map((schedule) => (
                                                        <option
                                                            key={schedule.id}
                                                            value={schedule.id}
                                                        >
                                                            Schedule #{schedule.id} - Flight #{schedule.flightId}
                                                            {" | "}
                                                            {schedule.departureDateTime}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {schedulesLoading && (
                                            <p>Loading schedules...</p>
                                        )}
                                    </div>
                                )}


                                {activeMenu === "schedules" && showScheduleForm && (
                                    <form
                                        className="flight-admin-form"
                                        onSubmit={handleScheduleSubmit}
                                    >
                                        <h3>
                                            {editingScheduleId
                                                ? "Edit Flight Schedule"
                                                : "Add New Flight Schedule"}
                                        </h3>

                                        <div className="flight-form-grid">
                                            <input
                                                name="flightId"
                                                type="number"
                                                min="1"
                                                placeholder="Flight ID"
                                                value={scheduleForm.flightId}
                                                onChange={handleScheduleInput}
                                                required
                                            />

                                            <input
                                                name="aircraftId"
                                                type="number"
                                                min="1"
                                                placeholder="Aircraft ID"
                                                value={scheduleForm.aircraftId}
                                                onChange={handleScheduleInput}
                                                required
                                            />

                                            <div>
                                                <label>Departure Date & Time</label>
                                                <input
                                                    name="departureDateTime"
                                                    type="datetime-local"
                                                    value={scheduleForm.departureDateTime}
                                                    onChange={handleScheduleInput}
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label>Arrival Date & Time</label>
                                                <input
                                                    name="arrivalDateTime"
                                                    type="datetime-local"
                                                    value={scheduleForm.arrivalDateTime}
                                                    onChange={handleScheduleInput}
                                                    required
                                                />
                                            </div>

                                            {editingScheduleId && (
                                                <select
                                                    name="status"
                                                    value={scheduleForm.status}
                                                    onChange={handleScheduleInput}
                                                >
                                                    <option value="SCHEDULED">SCHEDULED</option>
                                                    <option value="ACTIVE">ACTIVE</option>
                                                    <option value="CANCELLED">CANCELLED</option>
                                                </select>
                                            )}
                                        </div>

                                        <div className="flight-form-actions">
                                            <button
                                                type="submit"
                                                className="outline-button"
                                            >
                                                {editingScheduleId
                                                    ? "Update Schedule"
                                                    : "Save Schedule"}
                                            </button>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => {
                                                    setShowScheduleForm(false);
                                                    setEditingScheduleId(null);
                                                    setScheduleForm(emptySchedule);
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}


                                {activeMenu === "bookings" && showBookingDetails && (
                                    <div className="booking-details-panel">

                                        <div className="booking-details-header">
                                            <div>
                                                <span className="booking-details-eyebrow">BOOKING OVERVIEW</span>
                                                <h2>Booking Details</h2>
                                                <p>Complete customer booking information</p>
                                            </div>

                                            <button
                                                type="button"
                                                className="outline-button"
                                                onClick={() => {
                                                    setShowBookingDetails(false);
                                                    setSelectedBooking(null);
                                                }}
                                            >
                                                Close
                                            </button>
                                        </div>

                                        {bookingDetailsLoading ? (
                                            <p>Loading booking details...</p>
                                        ) : selectedBooking ? (
                                            <>
                                                <div className="booking-summary-card">
                                                    <div>
                                                        <span>BOOKING ID</span>
                                                        <h3>#{selectedBooking.bookingId}</h3>
                                                    </div>

                                                    <div>
                                                        <span>PNR NUMBER</span>
                                                        <h3>{selectedBooking.pnr}</h3>
                                                    </div>

                                                    <div>
                                                        <span>BOOKING STATUS</span>
                                                        <strong className={`booking-status ${selectedBooking.bookingStatus?.toLowerCase()}`}>
                                                            {selectedBooking.bookingStatus}
                                                        </strong>
                                                    </div>
                                                </div>


                                                {(selectedBooking.bookingStatus === "PENDING" ||
                                                    selectedBooking.bookingStatus === "CONFIRMED") && (
                                                        <div className="flight-action-buttons">
                                                            <button
                                                                type="button"
                                                                className="outline-button"
                                                                onClick={handleCancelBooking}
                                                            >
                                                                Cancel Booking
                                                            </button>
                                                        </div>
                                                    )}


                                                <div className="booking-details-grid">

                                                    <section className="booking-info-card">
                                                        <h3>Booking Information</h3>

                                                        <div className="booking-info-list">
                                                            <p><strong>User ID</strong><span>{selectedBooking.userId}</span></p>
                                                            <p><strong>Total Passengers</strong><span>{selectedBooking.totalPassengers}</span></p>
                                                            <p><strong>Total Amount</strong><span className="booking-amount">₹{Number(selectedBooking.totalAmount || 0).toLocaleString("en-IN")}</span></p>
                                                        </div>
                                                    </section>

                                                    <section className="booking-info-card booking-flight-card">
                                                        <h3>Flight Information</h3>

                                                        <div className="booking-airline-name">
                                                            <strong>{selectedBooking.airlineName || "—"}</strong>
                                                            <span>{selectedBooking.flightNumber || "—"}</span>
                                                        </div>

                                                        <div className="booking-route">
                                                            <div>
                                                                <strong>{selectedBooking.departureAirportCode || "—"}</strong>
                                                                <span>{selectedBooking.departureCity || "—"}</span>
                                                            </div>

                                                            <div className="booking-route-line">
                                                                <span>✈</span>
                                                            </div>

                                                            <div>
                                                                <strong>{selectedBooking.arrivalAirportCode || "—"}</strong>
                                                                <span>{selectedBooking.arrivalCity || "—"}</span>
                                                            </div>
                                                        </div>

                                                        <div className="booking-info-list">
                                                            <p>
                                                                <strong>Departure</strong>
                                                                <span>
                                                                    {selectedBooking.departureDateTime
                                                                        ? new Date(selectedBooking.departureDateTime).toLocaleString("en-IN")
                                                                        : "—"}
                                                                </span>
                                                            </p>

                                                            <p>
                                                                <strong>Arrival</strong>
                                                                <span>
                                                                    {selectedBooking.arrivalDateTime
                                                                        ? new Date(selectedBooking.arrivalDateTime).toLocaleString("en-IN")
                                                                        : "—"}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </section>

                                                    <section className="booking-info-card booking-passenger-card">
                                                        <h3>Passenger Information</h3>

                                                        {selectedBooking.passengers?.length > 0 ? (
                                                            <div className="booking-passenger-grid">
                                                                {selectedBooking.passengers.map((passenger) => (
                                                                    <div className="booking-passenger-item" key={passenger.passengerId}>
                                                                        <div className="booking-passenger-heading">
                                                                            <div className="booking-passenger-avatar">
                                                                                {passenger.firstName?.charAt(0)?.toUpperCase() || "P"}
                                                                            </div>

                                                                            <div>
                                                                                <strong>{passenger.firstName} {passenger.lastName}</strong>
                                                                                <span>{passenger.passengerType || "PASSENGER"}</span>
                                                                            </div>
                                                                        </div>

                                                                        <div className="booking-info-list">
                                                                            <p><strong>Age</strong><span>{passenger.age}</span></p>
                                                                            <p><strong>Gender</strong><span>{passenger.gender || "—"}</span></p>
                                                                            <p><strong>Seat Number</strong><span>{passenger.seatNumber || "—"}</span></p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p>No passenger details available.</p>
                                                        )}
                                                    </section>

                                                </div>
                                            </>
                                        ) : (
                                            <p>Booking details not available.</p>
                                        )}
                                    </div>
                                )}



                                <div className="admin-table-wrap">

                                    {activeMenu === "flights" ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.flights.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {flightsLoading ? (
                                                    <tr>
                                                        <td colSpan={7} className="empty-table-cell">
                                                            Loading flights...
                                                        </td>
                                                    </tr>
                                                ) : flights.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={7} className="empty-table-cell">
                                                            No flights found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    flights.map((flight) => (
                                                        <tr key={flight.id}>
                                                            <td>{flight.id}</td>
                                                            <td>{flight.flightNumber}</td>
                                                            <td>{flight.airlineId}</td>
                                                            <td>{flight.departureAirportId}</td>
                                                            <td>{flight.arrivalAirportId}</td>
                                                            <td>{flight.status}</td>
                                                            <td>
                                                                <div className="flight-action-buttons">
                                                                    <button
                                                                        type="button"
                                                                        className="outline-button"
                                                                        onClick={() => openEditFlightForm(flight)}
                                                                    >
                                                                        Edit
                                                                    </button>

                                                                    {flight.status === "ACTIVE" && (
                                                                        <button
                                                                            type="button"
                                                                            className="outline-button"
                                                                            onClick={() => handleDeactivateFlight(flight.id)}
                                                                        >
                                                                            Deactivate
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>

                                    ) : activeMenu === "airlines" ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.airlines.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {airlinesLoading ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            Loading airlines...
                                                        </td>
                                                    </tr>
                                                ) : airlines.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            No airlines found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    airlines.map((airline) => (
                                                        <tr key={airline.id}>
                                                            <td>{airline.id}</td>
                                                            <td>{airline.name}</td>
                                                            <td>{airline.code}</td>
                                                            <td>{airline.status}</td>
                                                            <td>
                                                                <div className="flight-action-buttons">
                                                                    <button
                                                                        type="button"
                                                                        className="outline-button"
                                                                        onClick={() => openEditAirlineForm(airline)}
                                                                    >
                                                                        Edit
                                                                    </button>

                                                                    {airline.status === "ACTIVE" && (
                                                                        <button
                                                                            type="button"
                                                                            className="outline-button"
                                                                            onClick={() => handleDeactivateAirline(airline.id)}
                                                                        >
                                                                            Deactivate
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>


                                    ) : activeMenu === "airports" ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.airports.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {airportsLoading ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            Loading airports...
                                                        </td>
                                                    </tr>
                                                ) : airports.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            No airports found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    airports.map((airport) => (
                                                        <tr key={airport.id}>
                                                            <td>{airport.id}</td>
                                                            <td>{airport.name}</td>
                                                            <td>{airport.code}</td>
                                                            <td>{airport.cityId}</td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="outline-button"
                                                                    onClick={() => openEditAirportForm(airport)}
                                                                >
                                                                    Edit
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>


                                    ) : activeMenu === "aircraft" ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.aircraft.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {aircraftLoading ? (
                                                    <tr>
                                                        <td colSpan={6} className="empty-table-cell">
                                                            Loading aircraft...
                                                        </td>
                                                    </tr>
                                                ) : aircraft.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={6} className="empty-table-cell">
                                                            No aircraft found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    aircraft.map((item) => (
                                                        <tr key={item.id}>
                                                            <td>{item.id}</td>
                                                            <td>{item.model}</td>
                                                            <td>{item.airlineId}</td>
                                                            <td>{item.totalSeats}</td>
                                                            <td>{item.status}</td>
                                                            <td>
                                                                <div className="flight-action-buttons">
                                                                    <button
                                                                        type="button"
                                                                        className="outline-button"
                                                                        onClick={() => openEditAircraftForm(item)}
                                                                    >
                                                                        Edit
                                                                    </button>

                                                                    {item.status === "ACTIVE" && (
                                                                        <button
                                                                            type="button"
                                                                            className="outline-button"
                                                                            onClick={() => handleDeactivateAircraft(item.id)}
                                                                        >
                                                                            Deactivate
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>


                                    ) : activeMenu === "aircraftSeats" ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Seat Number</th>
                                                    <th>Class</th>
                                                    <th>Type</th>
                                                    <th>Exit Row</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {seatsLoading ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            Loading seats...
                                                        </td>
                                                    </tr>
                                                ) : !selectedAircraftId ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            Please select an aircraft.
                                                        </td>
                                                    </tr>
                                                ) : aircraftSeats.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            No seats found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    aircraftSeats.map((seat) => (
                                                        <tr key={seat.id}>
                                                            <td>{seat.id}</td>
                                                            <td>{seat.seatNumber}</td>
                                                            <td>{seat.seatClass}</td>
                                                            <td>{seat.seatType}</td>
                                                            <td>{seat.isExitRow ? "Yes" : "No"}</td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="outline-button"
                                                                    onClick={() => openEditSeatForm(seat)}
                                                                >
                                                                    Edit
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>


                                    ) : activeMenu === "schedules" ? (

                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.schedules.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {schedulesLoading ? (
                                                    <tr>
                                                        <td colSpan={6} className="empty-table-cell">
                                                            Loading schedules...
                                                        </td>
                                                    </tr>
                                                ) : schedules.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={6} className="empty-table-cell">
                                                            No schedules found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    schedules.map((schedule) => (
                                                        <tr key={schedule.id}>
                                                            <td>{schedule.id}</td>
                                                            <td>{schedule.flightId}</td>
                                                            <td>
                                                                {schedule.departureDateTime
                                                                    ? new Date(schedule.departureDateTime).toLocaleString("en-IN")
                                                                    : "—"}
                                                            </td>
                                                            <td>
                                                                {schedule.arrivalDateTime
                                                                    ? new Date(schedule.arrivalDateTime).toLocaleString("en-IN")
                                                                    : "—"}
                                                            </td>
                                                            <td>{schedule.status}</td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="outline-button"
                                                                    onClick={() => openEditScheduleForm(schedule)}
                                                                >
                                                                    Edit
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>



                                    ) : activeMenu === "flightSeatInventory" ? (

                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.flightSeatInventory.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {flightSeatsLoading ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            Loading flight seats...
                                                        </td>
                                                    </tr>
                                                ) : !selectedScheduleId ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            Please select a flight schedule.
                                                        </td>
                                                    </tr>
                                                ) : flightSeats.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="empty-table-cell">
                                                            No flight seats found for this schedule.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    flightSeats.map((seat) => (
                                                        <tr key={seat.id}>
                                                            <td>{seat.id}</td>
                                                            <td>{seat.aircraftSeatId}</td>
                                                            <td>{seat.seatStatus}</td>
                                                            <td>
                                                                ₹{Number(seat.seatPrice).toLocaleString("en-IN")}
                                                            </td>

                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="outline-button"
                                                                    disabled={seat.seatStatus === "BOOKED"}
                                                                    onClick={() =>
                                                                        handleUpdateSeatPrice(seat.id, seat.seatPrice)
                                                                    }
                                                                >
                                                                    Edit Price
                                                                </button>
                                                            </td>

                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>

                                    ) : activeMenu === "bookings" ? (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.bookings.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {bookingsLoading ? (
                                                    <tr>
                                                        <td colSpan={6} className="empty-table-cell">
                                                            Loading bookings...
                                                        </td>
                                                    </tr>
                                                ) : bookings.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={6} className="empty-table-cell">
                                                            No bookings found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    bookings.map((booking) => (
                                                        <tr key={booking.id}>
                                                            <td>{booking.id}</td>
                                                            <td>{booking.pnr}</td>
                                                            <td>{booking.userId}</td>
                                                            <td>{booking.totalPassengers}</td>
                                                            <td>
                                                                ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
                                                            </td>
                                                            <td>{booking.bookingStatus}</td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="outline-button"
                                                                    onClick={() => loadBookingDetails(booking.id)}
                                                                >
                                                                    View Details
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>

                                    ) : activeMenu === "payments" ? (
                                        <div className="flight-admin-form">

                                            <h3>Refund Details Search</h3>

                                            <div className="flight-form-grid">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    placeholder="Enter Booking ID"
                                                    value={refundBookingId}
                                                    onChange={(e) => {
                                                        setRefundBookingId(e.target.value);
                                                        setRefundData(null);
                                                    }}
                                                />

                                                <button
                                                    type="button"
                                                    className="outline-button"
                                                    onClick={loadRefundDetails}
                                                    disabled={refundLoading}
                                                >
                                                    {refundLoading ? "Loading..." : "Search Refund"}
                                                </button>
                                            </div>

                                            {refundData && (
                                                <div className="booking-details-panel">

                                                    <h3>Booking #{refundData.bookingId}</h3>

                                                    {!refundData.paymentFound ? (
                                                        <p>No payment record found for this booking.</p>
                                                    ) : (
                                                        <>
                                                            <div className="booking-info-card">
                                                                <h3>Payment Information</h3>

                                                                <div className="booking-info-list">
                                                                    <p>
                                                                        <strong>Payment ID</strong>
                                                                        <span>{refundData.payment.paymentId}</span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Payment Reference</strong>
                                                                        <span>{refundData.payment.paymentReference || "—"}</span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Gateway Order ID</strong>
                                                                        <span>{refundData.payment.gatewayOrderId || "—"}</span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Gateway Payment ID</strong>
                                                                        <span>{refundData.payment.gatewayPaymentId || "—"}</span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Payment Method</strong>
                                                                        <span>{refundData.payment.paymentMethod || "—"}</span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Payment Status</strong>
                                                                        <span>{refundData.payment.paymentStatus}</span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Payment Amount</strong>
                                                                        <span>
                                                                            {refundData.payment.currency}{" "}
                                                                            {Number(refundData.payment.amount || 0).toLocaleString("en-IN")}
                                                                        </span>
                                                                    </p>

                                                                    <p>
                                                                        <strong>Paid At</strong>
                                                                        <span>{refundData.payment.paidAt || "—"}</span>
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="booking-info-card" style={{ marginTop: "18px" }}>
                                                                <h3>Refund Information</h3>

                                                                {refundData.refunds.length === 0 ? (
                                                                    <p>No refund records found for this payment.</p>
                                                                ) : (
                                                                    <div className="admin-table-wrap">
                                                                        <table className="admin-table">
                                                                            <thead>
                                                                                <tr>
                                                                                    <th>Refund ID</th>
                                                                                    <th>Refund Reference</th>
                                                                                    <th>Gateway Refund ID</th>
                                                                                    <th>Amount</th>
                                                                                    <th>Reason</th>
                                                                                    <th>Status</th>
                                                                                    <th>Created At</th>
                                                                                    <th>Processed At</th>
                                                                                </tr>
                                                                            </thead>

                                                                            <tbody>
                                                                                {refundData.refunds.map((refund) => (
                                                                                    <tr key={refund.refundId}>
                                                                                        <td>{refund.refundId}</td>
                                                                                        <td>{refund.refundReference || "—"}</td>
                                                                                        <td>{refund.gatewayRefundId || "—"}</td>
                                                                                        <td>
                                                                                            ₹{Number(refund.amount || 0).toLocaleString("en-IN")}
                                                                                        </td>
                                                                                        <td>{refund.reason || "—"}</td>
                                                                                        <td>
                                                                                            <strong className={`booking-status ${refund.refundStatus?.toLowerCase()}`}>
                                                                                                {refund.refundStatus || "UNKNOWN"}
                                                                                            </strong>
                                                                                        </td>
                                                                                        <td>{refund.createdAt || "—"}</td>
                                                                                        <td>{refund.processedAt || "—"}</td>
                                                                                    </tr>
                                                                                ))}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>


                                    ) : activeMenu === "users" ? (

                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {moduleInfo.users.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {users.map((user) => (
                                                    <tr key={user.id}>
                                                        <td>{user.id}</td>
                                                        <td>{user.fullName}</td>
                                                        <td>{user.email}</td>
                                                        <td>{user.phone || "—"}</td>
                                                        <td>{user.status}</td>
                                                        <td>
                                                            <button
                                                                type="button"
                                                                className="outline-button"
                                                                onClick={() => handleUserStatus(user.id, user.status)}
                                                            >
                                                                {user.status === "ACTIVE" ? "Deactivate" : "Activate"}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : activeMenu === "reports" ? null : (

                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    {activeModule.columns.map((column) => (
                                                        <th key={column}>{column}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td
                                                        colSpan={activeModule.columns.length}
                                                        className="empty-table-cell"
                                                    >
                                                        <strong>No data loaded</strong>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    )}

                                </div>


                                <div className="module-note">
                                    <strong>Next development step:</strong> Connect the
                                    corresponding secure Admin API before enabling data
                                    management actions.
                                </div>

                            </div>
                        </section>
                    )}

                    <footer className="admin-footer">
                        © 2026 AirBooking Admin Panel. All rights reserved.
                    </footer>

                </div>

            </main>
        </div>
    );
}

export default AdminDashboard;
