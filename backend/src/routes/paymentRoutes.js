import { Router } from 'express';
import { celebrate, Joi, Segments } from 'celebrate';
import { createPaymentController, getPaymentController } from '../controllers/paymentController.js';

export const paymentRouter = Router();

paymentRouter.post(
  '/',
  celebrate({
    [Segments.BODY]: Joi.object({
      amount: Joi.number().positive().precision(2).required(),
      description: Joi.string().max(140).required(),
      payer: Joi.object({
        name: Joi.string().max(120).required(),
        email: Joi.string().email().required(),
        document: Joi.string().pattern(/^[0-9]{11}$/).required()
      }).required(),
      expirationMinutes: Joi.number().min(5).max(1440).default(60)
    })
  }),
  createPaymentController
);

paymentRouter.get(
  '/:id',
  celebrate({
    [Segments.PARAMS]: Joi.object({
      id: Joi.string().guid({ version: 'uuidv4' }).required()
    })
  }),
  getPaymentController
);
