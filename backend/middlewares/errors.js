const ErrorHandler = require("../utils/errorHandler");

const errorMiddleware = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV === "development") {
    res.status(err.statusCode).json({
      success: false,
      error: err,
      message: err.message,
      stack: err.stack,
    });
  }

  if (process.env.NODE_ENV === "production") {
    let error = { ...err };

    error.message = err.message;

    // Handling CastError (Invalid ID)
    if (err.name === "CastError") {
      const message = `Resource not found. Invalid ${err.path}: ${err.value}`;
      error = new ErrorHandler(message, 404);
    }

    // Handling Duplicate Key Error
    if (err.code === 11000) {
      const message = `Duplicate ${Object.keys(err.keyValue)} entered`;
      error = new ErrorHandler(message, 400);
    }

    // Handling Validation Error
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors).map((error) => error.message);
      error = new ErrorHandler(message, 400);
    }
    // jeet error
    if (err.name === "jsonWebTokenError") {
      const message = "JSON Web Token is Invalid . Try Again !!!";
      error = new ErrorHandler(message, 400);
    }

    if (err.name === "TokenExpiredError") {
      const message = "JSON Web Token is Invalid . Try Again !!!";
      error = new ErrorHandler(message, 400);
    }
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

module.exports = errorMiddleware;
