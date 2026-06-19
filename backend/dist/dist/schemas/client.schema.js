"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateClientSchema = exports.createClientSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
// Reglas estrictas de ARCA para CUIT
const cuitRegex = /^\d{11}$/;
exports.createClientSchema = zod_1.z.object({
    body: zod_1.z.object({
        razon_social: zod_1.z.string({ message: 'La razón social es requerida' })
            .min(3, 'Debe tener al menos 3 caracteres')
            .max(200, 'Supera el límite de caracteres de ARCA'),
        cuit: zod_1.z.string({ message: 'El CUIT es requerido' })
            .regex(cuitRegex, 'El CUIT debe contener exactamente 11 números, sin guiones ni espacios. (Regla ARCA v4.2)'),
        direccion: zod_1.z.string().optional(),
        condicion_iva: zod_1.z.nativeEnum(client_1.CondicionIva, {
            message: 'Condición de IVA inválida o no soportada'
        }).default('RESPONSABLE_INSCRIPTO'),
        telefono: zod_1.z.string().optional(),
        email: zod_1.z.string().email('Formato de email inválido').optional().or(zod_1.z.literal('')),
    })
});
exports.updateClientSchema = zod_1.z.object({
    body: zod_1.z.object({
        razon_social: zod_1.z.string().min(3).max(200).optional(),
        cuit: zod_1.z.string().regex(cuitRegex, 'El CUIT debe tener 11 números sin guiones').optional(),
        direccion: zod_1.z.string().optional(),
        condicion_iva: zod_1.z.nativeEnum(client_1.CondicionIva).optional(),
        telefono: zod_1.z.string().optional(),
        email: zod_1.z.string().email().optional().or(zod_1.z.literal('')),
    })
});
