
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "@/config";

interface Appointment {
  id: number;
  user_name: string;
  user_email: string;
  appointment_date: string;
  appointment_time: string;
}

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/appointments/all`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch appointments");
        }
        return res.json();
      })
      .then((data) => {
        setAppointments(data);
      })
      .catch((error) => {
        console.error("Error fetching appointments:", error);
      });
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  /* Time Format Function (24hr → 12hr) */
  const formatTimeTo12Hour = (time: string) => {
    const [hour, minute] = time.split(":");
    let hours = parseInt(hour);
    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    hours = hours ? hours : 12;

    return `${hours}:${minute} ${ampm}`;
  };

  return (
    <div className="p-6">
      {/* Header with Logout */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Scheduled Appointments
        </h1>

        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>

      {appointments.length === 0 ? (
        <p>No appointments scheduled.</p>
      ) : (
        <table className="w-full border-collapse border">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">User</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Date</th>
              <th className="border p-2">Time</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => (
              <tr key={appt.id}>
                <td className="border p-2">{appt.user_name}</td>
                <td className="border p-2">{appt.user_email}</td>
                <td className="border p-2">
                  {new Date(appt.appointment_date).toLocaleDateString()}
                </td>
                <td className="border p-2">
                  {formatTimeTo12Hour(appt.appointment_time)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
