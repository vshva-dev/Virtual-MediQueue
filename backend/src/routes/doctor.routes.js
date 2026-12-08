import { Router } from "express";
import {
    registerDoctor,
    getAllDoctors,
    getDoctorById,
    updateAvailability,
    searchDoctors,
    listAnnouncements,
    createAnnouncement,
} from "../controllers/doctor.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { schemas } from "../validators/schemas.js";

const router = Router();

router.get("/", getAllDoctors);
router.get("/search", validate(schemas.searchDoctors), searchDoctors);
router.post("/register", requireAuth, validate(schemas.registerDoctor), registerDoctor);
router.get("/:doctorId", optionalAuth, validate(schemas.doctorIdParam), getDoctorById);
router.patch(
    "/:doctorId/availability",
    requireAuth,
    validate(schemas.updateAvailability),
    updateAvailability
);
router.get(
    "/:doctorId/announcements",
    validate(schemas.doctorIdParam),
    listAnnouncements
);
router.post(
    "/:doctorId/announcements",
    requireAuth,
    validate(schemas.announcement),
    createAnnouncement
);

export default router;
