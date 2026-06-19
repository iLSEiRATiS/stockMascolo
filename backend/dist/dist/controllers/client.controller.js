"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientController = void 0;
const client_service_1 = require("../services/client.service");
const asyncHandler_1 = require("../utils/asyncHandler");
class ClientController {
    static getAll = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const clients = await client_service_1.ClientService.getAll();
        res.json(clients);
    });
    static getById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const client = await client_service_1.ClientService.getById(Number(req.params.id));
        res.json(client);
    });
    static create = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const client = await client_service_1.ClientService.create(req.body);
        res.status(201).json(client);
    });
    static update = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const client = await client_service_1.ClientService.update(Number(req.params.id), req.body);
        res.json(client);
    });
    static delete = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        await client_service_1.ClientService.delete(Number(req.params.id));
        res.status(204).send();
    });
}
exports.ClientController = ClientController;
