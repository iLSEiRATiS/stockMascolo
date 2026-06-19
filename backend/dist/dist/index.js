"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
// Cargar variables de entorno inmediatamente
dotenv_1.default.config();
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const helmet_1 = __importDefault(require("helmet"));
const path_1 = __importDefault(require("path"));
const product_routes_1 = __importDefault(require("./routes/product.routes"));
const client_routes_1 = __importDefault(require("./routes/client.routes"));
const sale_routes_1 = __importDefault(require("./routes/sale.routes"));
const batch_routes_1 = __importDefault(require("./routes/batch.routes"));
const movement_routes_1 = __importDefault(require("./routes/movement.routes"));
const currency_routes_1 = __importDefault(require("./routes/currency.routes"));
const error_middleware_1 = require("./middlewares/error.middleware");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Security Middlewares
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false, // Desactivar temporalmente CSP para permitir que Vite cargue scripts/estilos sin bloqueos locales
}));
app.use((0, cors_1.default)());
app.use((0, morgan_1.default)('dev'));
app.use(express_1.default.json());
// Rutas API
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Mascolo Quimicos Backend' });
});
app.use('/api/products', product_routes_1.default);
app.use('/api/clients', client_routes_1.default);
app.use('/api/sales', sale_routes_1.default);
app.use('/api/batches', batch_routes_1.default);
app.use('/api/movements', movement_routes_1.default);
app.use('/api/settings', currency_routes_1.default);
// Manejo global de errores
app.use(error_middleware_1.errorHandler);
// Servir Frontend estático (Modo Portable/Pendrive)
const frontendDistPath = path_1.default.resolve(__dirname, '../../frontend/dist');
app.use(express_1.default.static(frontendDistPath));
app.use((req, res, next) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path_1.default.join(frontendDistPath, 'index.html'));
    }
    else {
        next();
    }
});
// Servidor
app.listen(PORT, () => {
    console.log(`🚀 Mascolo Quimicos Portable System running on port ${PORT}`);
});
