const { AppError } = require('../utils/AppError');

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(
      { body: req.body, query: req.query, params: req.params },
      { abortEarly: false, stripUnknown: true }
    );

    if (error) {
      return next(
        new AppError('Validation error', 400, 'VALIDATION_ERROR', {
          errors: error.details.map((d) => ({ message: d.message, path: d.path })),
        })
      );
    }

    req.body = value.body;
    req.query = value.query;
    req.params = value.params;
    next();
  };
}

module.exports = { validate };

