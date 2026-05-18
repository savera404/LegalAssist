import { Request, Response, NextFunction } from "express";
import { CustomError } from "../utils/customError";

const devErrors = (err: CustomError, res: Response) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    stackTrace: err.stack,
    error: err,
  });
};

const prodErrors = (err: CustomError, res: Response) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    res.status(500).json({
      status: "error",
      message: "Something went wrong. Please try again.",
    });
  }
};

// Handle duplicate fields error (MongoDB)
const handleDuplicateFieldsDB = (err: any): CustomError => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `Duplicate field value: '${value}' for '${field}'. Please use another value.`;
  return new CustomError(message, 400);
};

// Handle validation errors
const handleValidationErrorDB = (err: any): CustomError => {
  const messages = Object.values(err.errors).map((el: any) => el.message);
  return new CustomError(messages.join(". "), 400);
};

// Handle invalid ObjectId errors
const handleCastErrorDB = (err: any): CustomError => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new CustomError(message, 400);
};

// Global error handling middleware
export const globalErrorHandler = (
  err: any,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) return next(err);

  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    devErrors(err, res);
  } else {
    let error = { ...err, message: err.message };

    if (err.name === "ValidationError") error = handleValidationErrorDB(err);
    if (err.code === 11000) error = handleDuplicateFieldsDB(err);
    if (err.name === "CastError") error = handleCastErrorDB(err);

    prodErrors(error as CustomError, res);
  }
};
