"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurrencyService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
class CurrencyService {
    static async getDolarOficial() {
        try {
            const response = await fetch('https://dolarapi.com/v1/dolares/oficial');
            if (!response.ok) {
                throw new Error('Error en la respuesta de DolarApi');
            }
            const data = await response.json();
            const cotizacionVenta = data.venta;
            this.updateFallbackRate(cotizacionVenta).catch(err => console.error('Error actualizando cotización de respaldo:', err));
            return cotizacionVenta;
        }
        catch (error) {
            console.error('Fallo al obtener dólar en tiempo real, usando fallback:', error);
            return await this.getFallbackRate();
        }
    }
    static async getFallbackRate() {
        const settings = await prisma_1.default.settings.findUnique({ where: { id: 1 } });
        if (!settings) {
            return 1000; // Hardcoded fallback if nothing exists
        }
        return Number(settings.cotizacion_dolar_oficial);
    }
    static async updateFallbackRate(rate) {
        await prisma_1.default.settings.upsert({
            where: { id: 1 },
            update: { cotizacion_dolar_oficial: rate },
            create: { id: 1, cotizacion_dolar_oficial: rate }
        });
    }
}
exports.CurrencyService = CurrencyService;
