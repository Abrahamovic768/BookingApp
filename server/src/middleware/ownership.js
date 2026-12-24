import { AppError } from "../utils/AppError.js";

// Throws unless the user owns the document (via its provider field) or is an admin.
export function assertOwner(doc, user) {
  if (!doc) throw new AppError("Not found", 404);
  const isOwner = String(doc.provider) === String(user._id);
  if (!isOwner && user.role !== "admin") throw new AppError("Forbidden", 403);
}
