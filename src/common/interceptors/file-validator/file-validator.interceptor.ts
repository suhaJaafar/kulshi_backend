import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';

export const MAX_FILE_SIZE = 1024 * 1024 * 2; // 2MB
export const SUPPORTED_MIME_TYPES = [
  'image/png',
  'image/jpg',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'image/svg+xml',
];

@Injectable()
export class FileValidatorInterceptor implements NestInterceptor {
  private required = false;
  private multiple = false;
  private maxSize = MAX_FILE_SIZE;

  /**
   * Configures the internal verification options
   * @returns {FileValidatorInterceptor} The interceptor instance
   */
  configure(options: {
    required?: boolean;
    multiple?: boolean;
    maxSize?: number;
  }): FileValidatorInterceptor {
    if (options.required !== undefined) this.required = options.required;
    if (options.multiple !== undefined) this.multiple = options.multiple;
    if (options.maxSize !== undefined) this.maxSize = options.maxSize;
    return this;
  }

  /**
   * Intercepts the request and validates the file
   * @param context
   * @param next
   * @throws {BadRequestException} If the file is invalid
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request: Request = context.switchToHttp().getRequest();
    let validated = false;
    if (!this.multiple && request.file) {
      if (!this.isCompliant(request.file))
        throw new BadRequestException('Invalid file');
      validated = true;
    }
    if (this.multiple && request.files) {
      const files = request.files as Express.Multer.File[];
      files.forEach((file) => {
        if (!this.isCompliant(file))
          throw new BadRequestException('Invalid file');
      });
      validated = true;
    }
    if (!validated && this.required)
      throw new BadRequestException('File is required');
    return next.handle();
  }

  /**
   * Validates if the file is compliant with the requirements
   * @param file
   * @private
   * @throws {BadRequestException} If the file is not compliant
   */
  private isCompliant(file: Express.Multer.File) {
    // Check if the value is a file
    if (this.required && (!file || !file?.originalname || !file?.mimetype))
      throw new BadRequestException('File is required');

    // Check if the file has a compliant mime type
    if (!SUPPORTED_MIME_TYPES.includes(file.mimetype))
      throw new BadRequestException('Invalid file type');

    // Check if the file is not too large
    if (this.maxSize && file.size > MAX_FILE_SIZE)
      throw new BadRequestException('File is too large');

    return true;
  }
}
