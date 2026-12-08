import mongoose from "mongoose";
import { startOfDay } from "date-fns";

/**
 * Per-doctor, per-day counter used to assign monotonically increasing
 * queue numbers without race conditions. The unique index guarantees
 * findOneAndUpdate(..., { upsert: true }) is atomic.
 */
const counterSchema = new mongoose.Schema(
    {
        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true,
        },
        date: { type: Date, required: true },
        count: { type: Number, default: 0 },
    },
    { versionKey: false }
);
counterSchema.index({ doctorId: 1, date: 1 }, { unique: true });

export const Counter = mongoose.model("Counter", counterSchema);

const appointmentSchema = new mongoose.Schema(
    {
        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true,
            index: true,
        },
        bookedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        patientName: { type: String, required: true, trim: true },
        age: {
            type: Number,
            required: true,
            min: [0, "Age cannot be negative"],
            max: [120, "Age cannot exceed 120"],
        },
        gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
        contact: {
            type: String,
            required: true,
            validate: {
                validator: (v) => /^\d{10}$/.test(v),
                message: "Contact must be exactly 10 digits",
            },
        },
        date: { type: Date, required: true, default: Date.now },
        bookingDay: Date,
        status: {
            type: String,
            enum: ["Pending", "CheckedIn", "Completed", "Cancelled"],
            default: "Pending",
            index: true,
        },
        queueNumber: { type: Number, required: true, default: 0 },
    },
    { timestamps: true }
);

appointmentSchema.index({ doctorId: 1, date: 1 });
appointmentSchema.index(
    { doctorId: 1, bookedBy: 1, bookingDay: 1 },
    {
        unique: true,
        partialFilterExpression: {
            bookingDay: { $exists: true },
            status: { $in: ["Pending", "CheckedIn"] },
        },
    }
);

appointmentSchema.pre("save", async function () {
    if (!this.isNew) return;
    this.bookingDay = startOfDay(this.date);
    const counter = await Counter.findOneAndUpdate(
        { doctorId: this.doctorId, date: this.bookingDay },
        { $inc: { count: 1 } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    this.queueNumber = counter.count;
});

export const Appointment = mongoose.model("Appointment", appointmentSchema);
