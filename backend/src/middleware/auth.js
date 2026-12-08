import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

const readUser = (req) => {
    const header = req.headers.authorization;
    const token = req.cookies?.accessToken || (header?.startsWith("Bearer ") && header.slice(7));
    if (!token) return undefined;
    const { sub: id, role } = verifyAccessToken(token);
    return { id, role };
};

export const optionalAuth = (req, _res, next) => {
    try {
        req.user = readUser(req);
    } catch {
        // Public routes remain available with an expired or invalid token.
    }
    next();
};

/**
 * Read access token from httpOnly cookie or Authorization: Bearer header.
 * Attaches { id, role } to req.user. Throws 401 if missing/invalid.
 */
export const requireAuth = (req, _res, next) => {
    try {
        req.user = readUser(req);
        if (!req.user) {
            return next(new ApiError(401, "Authentication required"));
        }
        next();
    } catch (err) {
        next(new ApiError(401, err.name === "TokenExpiredError" ? "Token expired" : "Invalid token"));
    }
};

/** requireRole("admin") or requireRole("doctor", "admin"). */
export const requireRole = (...allowed) => (req, _res, next) => {
    if (!req.user) return next(new ApiError(401, "Authentication required"));
    if (!allowed.includes(req.user.role)) {
        return next(new ApiError(403, "You do not have permission to perform this action"));
    }
    next();
};
