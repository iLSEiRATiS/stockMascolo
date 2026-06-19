"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const currency_controller_1 = require("../controllers/currency.controller");
const router = (0, express_1.Router)();
router.get('/dolar-oficial', currency_controller_1.CurrencyController.getDolarRate);
exports.default = router;
