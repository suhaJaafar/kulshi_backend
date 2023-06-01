import { ApiBody, ApiConsumes, ApiProperty } from '@nestjs/swagger';

interface ApiFileOptions {
  name?: string;
  description?: string;
  required?: boolean;
}

class FileUploadDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File to upload',
  })
  file: Express.Multer.File;
}

export const ApiFile =
  ({ name = 'file', description, required }: ApiFileOptions): MethodDecorator =>
  (
    target: any,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor,
  ) => {
    ApiConsumes('multipart/form-data')(target, propertyKey, descriptor);
    ApiBody({ type: FileUploadDto })(target, propertyKey, descriptor);
    ApiBody({
      type: 'multipart/form-data',
      schema: {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            format: 'binary',
            description,
          },
        },
        required: [required ? name : ''].filter(Boolean),
      },
    })(target, propertyKey, descriptor);
  };
