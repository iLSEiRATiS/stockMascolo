"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovementController = void 0;
const movement_service_1 = require("../services/movement.service");
const asyncHandler_1 = require("../utils/asyncHandler");
class MovementController {
    static getAll = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const movements = await movement_service_1.MovementService.getAll(req.query);
        res.json(movements);
    });
}
exports.MovementController = MovementController;
