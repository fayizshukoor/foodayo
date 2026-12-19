import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export const ApiEnvelopeResponse = <TModel extends Type<any>>(model: TModel) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      schema: {
        properties: {
          status: { type: 'string', example: 'success' },
          data: { $ref: getSchemaPath(model) },
          error: { type: 'object', nullable: true, example: null },
        },
      },
    }),
  );
};