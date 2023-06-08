import { Injectable } from '@nestjs/common';
import { type TransformationOptions, v2 as cloudinary } from 'cloudinary';
import { type CloudinaryResponse } from './interfaces/cloudinary-response';
import { type Express } from 'express';
import { createReadStream } from 'streamifier';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CloudinaryService {
  constructor(private readonly configService: ConfigService) {}

  uploadFile(
    file: Express.Multer.File,
    transformation?: TransformationOptions,
  ): Promise<CloudinaryResponse> {
    return new Promise<CloudinaryResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          transformation,
          folder: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject('Unable to upload image');
          resolve(result);
        },
      );

      createReadStream(file.buffer).pipe(uploadStream);
    });
  }

  deleteFile(publicId: string): Promise<CloudinaryResponse> {
    return new Promise<CloudinaryResponse>(async (resolve, reject) => {
      await cloudinary.uploader.destroy(publicId, (error, result) => {
        if (error) return reject(error);
        if (!result) return reject('Unable to delete image');
        resolve(result);
      });
    });
  }
}

// import { Injectable } from '@nestjs/common';
// import { type TransformationOptions, v2 as cloudinary } from 'cloudinary';
// import { CloudinaryResponse } from './interfaces/cloudinary-response';
// import { Express } from 'express';
// import { createReadStream } from 'streamifier';
// import { ConfigService } from '@nestjs/config';

// @Injectable()
// export class CloudinaryService {
//   constructor(private readonly configService: ConfigService) {}

//   uploadFile(
//     file: Express.Multer.File | string,
//     transformation?: TransformationOptions,
//   ): Promise<CloudinaryResponse> {
//     return new Promise<CloudinaryResponse>((resolve, reject) => {
//       const uploadStream = cloudinary.uploader.upload_stream(
//         {
//           transformation,
//           folder: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
//         },
//         (error, result) => {
//           if (error) return reject(error);
//           if (!result) return reject('Unable to upload image');
//           resolve(result);
//         },
//       );

//       if (typeof file === 'string') {
//         // File is a URL
//         cloudinary.uploader.upload(file, (error, result) => {
//           if (error) return reject(error);
//           if (!result) return reject('Unable to upload image');
//           resolve(result);
//         });
//       } else {
//         // File is a Multer file object
//         createReadStream(file.buffer).pipe(uploadStream);
//       }
//     });
//   }

//   deleteFile(publicId: string): Promise<CloudinaryResponse> {
//     return new Promise<CloudinaryResponse>((resolve, reject) => {
//       cloudinary.uploader.destroy(publicId, (error, result) => {
//         if (error) return reject(error);
//         if (!result) return reject('Unable to delete image');
//         resolve(result);
//       });
//     });
//   }
// }
