import { PageWrapper } from "@/components/layout/PageWrapper";
import { AppointmentBooking } from "@/components/appointments/AppointmentBooking";

const Appointments = () => {
  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-quicksand font-bold text-3xl md:text-4xl text-foreground mb-2">
            Book a Session
          </h1>
          <p className="text-muted-foreground">
            Connect with a mental health professional
          </p>
        </div>

        <AppointmentBooking />
      </div>
    </PageWrapper>
  );
};

export default Appointments;
