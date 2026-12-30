import { Router } from "express";
import * as todoController from "../controllers/todo.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { createTodoSchema, updateTodoSchema, todoIdParamsSchema } from "shared";

const router = Router();

router.use(requireAuth)

router.get(
  "/",
  todoController.getAll,
);

router.get(
  "/:id",
  validate(todoIdParamsSchema, 'params'),
  todoController.getById,
);

router.post(
  "/",
  validate(createTodoSchema),
  todoController.create,
);

router.patch(
  "/:id",
  validate(todoIdParamsSchema, 'params'),
  validate(updateTodoSchema),
  todoController.update,
);

router.delete(
  "/:id",
  validate(todoIdParamsSchema, 'params'),
  todoController.remove,
);

export default router;
