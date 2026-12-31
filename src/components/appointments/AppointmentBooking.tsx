
import { useState } from "react";
import { API_BASE } from "@/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Clock, User, Check } from "lucide-react";

interface Therapist {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  available: boolean;
}

const therapists: Therapist[] = [
  {
    id: "1",
    name: "Dr.Sujatha",
    specialty: "Psychologist",
    avatar: "👩‍⚕️",
    available: true,
  },
];

const timeSlots = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
];

export function AppointmentBooking() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTherapist, setSelectedTherapist] =
    useState<Therapist | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [isBooked, setIsBooked] = useState(false);

  /* ---------- GET LOGGED-IN USER ---------- */
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  /* ---------- CONVERT 12-HOUR TO 24-HOUR FORMAT ---------- */
  const formatTimeForDB = (time: string) => {
    const [hourMin, modifier] = time.split(" ");
    let [hours, minutes] = hourMin.split(":");

    if (modifier === "PM" && hours !== "12") {
      hours = String(parseInt(hours, 10) + 12);
    }

    if (modifier === "AM" && hours === "12") {
      hours = "00";
    }

    return `${hours.padStart(2, "0")}:${minutes}:00`;
  };

  const formatTimeTo12Hour = (time: string) => {
    const [hour, minute] = time.split(":");
    let hours = parseInt(hour);
    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    hours = hours ? hours : 12;

    return `${hours}:${minute} ${ampm}`;
  };

  /* ---------- BOOK APPOINTMENT ---------- */
  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTherapist || !selectedTime) return;

    try {
      const formattedDate = selectedDate.toISOString().split("T")[0];
      const formattedTime = formatTimeForDB(selectedTime);

      const response = await fetch(`${API_BASE}/appointments/book`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_name: storedUser.name || storedUser.user_name || "",
          user_email: storedUser.email || storedUser.user_email || "",
          appointment_date: formattedDate,
          appointment_time: formattedTime,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsBooked(true);

        toast.success("Appointment booked! 🎉", {
          description: `Your session with ${selectedTherapist.name} is confirmed.`,
        });
      } else {
        toast.error("Booking failed ❌");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Server error ❌");
    }
  };

  /* ---------- RESET BOOKING ---------- */
  const handleReset = () => {
    setSelectedDate(undefined);
    setSelectedTherapist(null);
    setSelectedTime(null);
    setStep(1);
    setIsBooked(false);
  };

  /* ---------- BOOKING CONFIRMATION ---------- */
  if (isBooked) {
    return (
      <Card className="border-0 shadow-card">
        <CardContent className="p-8 text-center">
          <div className="w-20 h-20 rounded-full gradient-hope flex items-center justify-center mx-auto mb-6 animate-breathe">
            <Check className="w-10 h-10 text-primary-foreground" />
          </div>

          <h3 className="font-quicksand font-bold text-2xl text-foreground mb-2">
            Appointment Confirmed! 🎉
          </h3>

          <p className="text-muted-foreground mb-6">
            Your session with {selectedTherapist?.name} is scheduled for{" "}
            {selectedDate?.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}{" "}
            at {selectedTime}.
          </p>

          <div className="bg-muted rounded-2xl p-4 mb-6">
            <p className="text-sm text-muted-foreground">
              You'll receive a confirmation email with meeting details shortly.
            </p>
          </div>

          <Button variant="calm" onClick={handleReset}>
            Book Another Appointment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* ---------- PROGRESS STEPS ---------- */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                step >= s
                  ? "gradient-hope text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {s}
            </div>

            {s < 3 && (
              <div
                className={cn(
                  "w-12 h-1 rounded-full transition-all",
                  step > s ? "bg-primary" : "bg-muted"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* ---------- STEP 1: SELECT THERAPIST ---------- */}
      {step === 1 && (
        <Card className="border-0 shadow-card animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Choose a Therapist
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {therapists.map((therapist) => (
              <button
                key={therapist.id}
                onClick={() => {
                  if (therapist.available) {
                    setSelectedTherapist(therapist);
                    setStep(2);
                  }
                }}
                disabled={!therapist.available}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left",
                  therapist.available
                    ? "hover:border-primary hover:shadow-soft cursor-pointer"
                    : "opacity-50 cursor-not-allowed",
                  selectedTherapist?.id === therapist.id &&
                    "border-primary bg-primary/5"
                )}
              >
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-2xl">
                  {therapist.avatar}
                </div>

                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {therapist.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {therapist.specialty}
                  </p>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ---------- STEP 2: SELECT DATE ---------- */}
      {step === 2 && (
        <Card className="border-0 shadow-card animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              Select a Date
            </CardTitle>
          </CardHeader>

          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                setSelectedDate(date);
                if (date) setStep(3);
              }}
              disabled={(date) =>
                date < new Date() ||
                date.getDay() === 0 ||
                date.getDay() === 6
              }
              className="rounded-2xl border-0 mx-auto"
            />

            <div className="mt-4 flex gap-2">
              <Button
                variant="ghost"
                onClick={() => setStep(1)}
                className="flex-1"
              >
                Back
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ---------- STEP 3: SELECT TIME ---------- */}
      {step === 3 && (
        <Card className="border-0 shadow-card animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Choose a Time
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={cn(
                    "p-3 rounded-xl border transition-all font-medium",
                    selectedTime === time
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:border-primary hover:shadow-soft"
                  )}
                >
                  {time}
                </button>
              ))}
            </div>

            {selectedTime && (
              <div className="bg-muted rounded-2xl p-4 mb-6">
                <p className="text-sm text-muted-foreground mb-2">
                  Appointment Summary
                </p>

                <p className="font-medium text-foreground">
                  {selectedTherapist?.name} •{" "}
                  {selectedTherapist?.specialty}
                </p>

                <p className="text-sm text-muted-foreground">
                  {selectedDate?.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}{" "}
                  at {selectedTime}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => setStep(2)}
                className="flex-1"
              >
                Back
              </Button>

              <Button
                variant="hope"
                onClick={handleBookAppointment}
                disabled={!selectedTime}
                className="flex-1"
              >
                Confirm Booking
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
