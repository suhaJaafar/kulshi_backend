import { ApiHeader } from "@nestjs/swagger";
import { HeaderAcceptOptions } from "@app/enums";

export const ApiJsonContentHeader =
  (): MethodDecorator => (target, propertyKey, descriptor) => {
    ApiHeader({
      name: "content-type",
      enum: HeaderAcceptOptions,
      required: false,
      description:
        "Use `application/json` if you're sending data in the request body",
    })(target, propertyKey, descriptor);
  };
