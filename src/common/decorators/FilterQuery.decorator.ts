import { createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

/**
 * Creates a parameter decorator that validates and transforms query params into a DTO
 * @param dtoClass The DTO class to transform query params into
 */
export function FilterQuery(dtoClass?: any) {
    return createParamDecorator((data, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const queryParams = request.query;

        const finalDtoClass = dtoClass || Reflect.getMetadata('design:type', data?.target, data?.key);

        const dtoInstance = plainToInstance(finalDtoClass, queryParams, {
            enableImplicitConversion: true
        });

        const errors = validateSync(dtoInstance as object);
        if (errors.length > 0) {
            throw new BadRequestException(errors);
        }

        return dtoInstance;
    })();
}