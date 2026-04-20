import { Router, type IRouter } from "express";
import healthRouter from "./health";
import booksRouter from "./books";
import authorsRouter from "./authors";

const router: IRouter = Router();

router.use(healthRouter);
router.use(booksRouter);
router.use(authorsRouter);

export default router;
