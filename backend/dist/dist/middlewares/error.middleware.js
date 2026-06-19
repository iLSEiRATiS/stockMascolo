"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    if (process.env.NODE_ENV === 'development') {
        res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
            stack: err.stack,
            error: err
        });
    }
    else {
        // Producción: no filtrar stack trace
        res.status(err.statusCode).json({
            status: 'error',
            message: err.isOperational ? err.message : 'Algo salió muy mal'
        });
    }
};
exports.errorHandler = errorHandler;
