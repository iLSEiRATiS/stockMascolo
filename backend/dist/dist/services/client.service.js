"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const AppError_1 = require("../utils/AppError");
class ClientService {
    static async getAll() {
        return await prisma_1.default.client.findMany({
            orderBy: { razon_social: 'asc' }
        });
    }
    static async getById(id) {
        const client = await prisma_1.default.client.findUnique({
            where: { id },
            include: {
                sales: {
                    orderBy: { createdAt: 'desc' }
                },
                payments: {
                    take: 10,
                    orderBy: { createdAt: 'desc' }
                }
            }
        });
        if (!client)
            throw new AppError_1.AppError('Cliente no encontrado', 404);
        return client;
    }
    static async create(data) {
        // Validar si el CUIT ya existe
        const existingClient = await prisma_1.default.client.findUnique({
            where: { cuit: data.cuit }
        });
        if (existingClient) {
            throw new AppError_1.AppError('Ya existe un cliente con este CUIT', 400);
        }
        return await prisma_1.default.client.create({
            data: {
                razon_social: data.razon_social,
                cuit: data.cuit,
                direccion: data.direccion,
                condicion_iva: data.condicion_iva,
                telefono: data.telefono,
                email: data.email
            }
        });
    }
    static async update(id, data) {
        const client = await this.getById(id);
        // Si intenta cambiar el CUIT, validar que no choque con otro
        if (data.cuit && data.cuit !== client.cuit) {
            const existing = await prisma_1.default.client.findUnique({ where: { cuit: data.cuit } });
            if (existing)
                throw new AppError_1.AppError('El nuevo CUIT ya está registrado en otro cliente', 400);
        }
        return await prisma_1.default.client.update({
            where: { id },
            data
        });
    }
    static async delete(id) {
        await this.getById(id);
        // Validar que no tenga deudas antes de eliminar
        const client = await prisma_1.default.client.findUnique({ where: { id } });
        if (client && (Number(client.saldo_fiscal) < 0 || Number(client.saldo_interno) < 0)) {
            throw new AppError_1.AppError('No se puede eliminar un cliente que posee saldo deudor', 400);
        }
        return await prisma_1.default.client.delete({
            where: { id }
        });
    }
}
exports.ClientService = ClientService;
