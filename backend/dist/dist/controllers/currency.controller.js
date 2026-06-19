"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurrencyController = void 0;
const currency_service_1 = require("../services/currency.service");
const asyncHandler_1 = require("../utils/asyncHandler");
class CurrencyController {
    static getDolarRate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const rate = await currency_service_1.CurrencyService.getDolarOficial();
        res.json({
            status: 'success',
            cotizacion: rate,
            fecha_consulta: new Date()
        });
    });
}
exports.CurrencyController = CurrencyController;
