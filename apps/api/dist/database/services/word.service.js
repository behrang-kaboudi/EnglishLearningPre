"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWord = createWord;
// src/database/services/word.service.ts
const client_js_1 = require("../client.js");
const applyMeta_js_1 = require("../meta/applyMeta.js");
async function createWord(data, ctx) {
    const withMeta = (0, applyMeta_js_1.applyMeta)(null, data, ctx);
    return client_js_1.prisma.wordV2.create({
        data: withMeta,
    });
}
//# sourceMappingURL=word.service.js.map