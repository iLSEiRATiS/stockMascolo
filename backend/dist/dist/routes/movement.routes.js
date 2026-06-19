"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const movement_controller_1 = require("../controllers/movement.controller");
const router = (0, express_1.Router)();
router.get('/', movement_controller_1.MovementController.getAll);
exports.default = router;
