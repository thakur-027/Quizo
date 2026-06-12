import { Request, Response, NextFunction } from "express";

/**
 * Middleware that rejects requests without an active teacher session.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if ((req.session as any).teacherId) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorised. Please log in first." });
  }
}
