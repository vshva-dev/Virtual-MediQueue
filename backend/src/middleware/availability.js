import { Doctor } from "../models/doctor.model.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Verifies that the doctor referenced in req.body.doctorId is currently
 * within one of their availability windows.
 */
export const ensureWithinAvailability = async (req, _res, next) => {
    try {
        const { doctorId } = req.body;
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) return next(new ApiError(404, "Doctor not found"));

        const now = new Date();
        const currentDay = now.toLocaleString("en-US", { weekday: "long" });
        const currentTime = now.toTimeString().slice(0, 5); // HH:mm

        const slots = doctor.availability.filter((a) => a.day === currentDay);
        if (slots.length === 0) {
            return next(new ApiError(400, `Doctor is not available today (${currentDay})`));
        }
        if (!slots.some(({ start, end }) => currentTime >= start && currentTime <= end)) {
            const hours = slots.map(({ start, end }) => `${start}–${end}`).join(", ");
            return next(
                new ApiError(
                    400,
                    `Doctor's hours on ${currentDay} are ${hours}`
                )
            );
        }

        req.bookingTime = now;
        next();
    } catch (err) {
        next(err);
    }
};
