const Joi = require('joi');

const movementCreateSchema = Joi.object({
  origin_location_id: Joi.number().integer().required(),
  destination_location_id: Joi.number().integer().required(),
  items: Joi.array()
    .items(
      Joi.object({
        goods_id: Joi.number().integer().required(),
        quantity: Joi.number().integer().greater(0).required()
      })
    )
    .min(1)
    .required()
});

module.exports = { movementCreateSchema };
