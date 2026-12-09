/**
 * Error with an HTTP status code, thrown from controllers and understood
 * by the central error handler.
 */
class HttpError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = HttpError;
