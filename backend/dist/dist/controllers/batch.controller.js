"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatchController = void 0;
const batch_service_1 = require("../services/batch.service");
const asyncHandler_1 = require("../utils/asyncHandler");
class BatchController {
    static getAll = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const batches = await batch_service_1.BatchService.getAll();
        res.json(batches);
    });
    static update = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const batch = await batch_service_1.BatchService.update(Number(req.params.id), req.body);
        res.json(batch);
    });
    static delete = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        await batch_service_1.BatchService.delete(Number(req.params.id));
        res.status(204).send();
    });
}
exports.BatchController = BatchController;
