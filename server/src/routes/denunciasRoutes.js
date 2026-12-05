import express from "express";
import * as denunciasController from "../controllers/denunciasControllers.js";
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { moderadorMiddleware } from "../middlewares/moderadorMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, denunciasController.criarDenuncia)
router.get("/usuario", authMiddleware, denunciasController.listarMinhasDenuncias)
router.get("/", authMiddleware, moderadorMiddleware, denunciasController.listarTodasDenuncias)
// Análise de denúncias (só o CA): lista agrupada por publicação e registro do parecer
router.get("/publicacoes", authMiddleware, moderadorMiddleware, denunciasController.listarDenunciasPorPublicacao)
router.patch("/publicacoes/:publicacaoId/decisao", authMiddleware, moderadorMiddleware, denunciasController.decidirDenunciasDaPublicacao)
router.patch("/status/:id", authMiddleware, moderadorMiddleware, denunciasController.atualizarStatusDenuncia)
router.delete("/:id", authMiddleware, denunciasController.excluirDenuncia)

export default router;
