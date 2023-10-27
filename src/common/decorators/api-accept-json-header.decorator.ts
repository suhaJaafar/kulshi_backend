import { ApiHeader } from "@nestjs/swagger";
import { HeaderAcceptOptions } from "@app/enums";

export const ApiAcceptJSONHeader =
  (): MethodDecorator => (target, propertyKey, descriptor) => {
    ApiHeader({
      name: "accept",
      description:
        "Use `application/json` if you're expecting the response in the body",
      enum: HeaderAcceptOptions,
      required: false,
    })(target, propertyKey, descriptor);
  };
