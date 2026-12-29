import { Router } from "express";
import * as todoController from "../controllers/todo.controller.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { createTodoSchema, updateTodoSchema, todoIdParamsSchema } from "shared";

const router = Router();

router.use(requireAuth)

router.get(
  "/",
  asyncHandler(todoController.getAll)
);

router.get(
  "/:id",
  validate(todoIdParamsSchema, 'params'),
  asyncHandler(todoController.getById)
);

router.post(
  "/",
  validate(createTodoSchema),
  asyncHandler(todoController.create)
);

router.patch(
  "/:id",
  validate(todoIdParamsSchema, 'params'),
  validate(updateTodoSchema),
  asyncHandler(todoController.update)
);

router.delete(
  "/:id",
  validate(todoIdParamsSchema, 'params'),
  asyncHandler(todoController.remove)
);

export default router;
