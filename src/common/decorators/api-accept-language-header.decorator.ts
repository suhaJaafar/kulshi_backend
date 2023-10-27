import { ApiHeader } from "@nestjs/swagger";
import { SupportedLanguages } from "@app/enums";

export const ApiAcceptLanguageHeader =
  (): MethodDecorator => (target, propertyKey, descriptor) => {
    ApiHeader({
      name: "accept-language",
      description: "Language code",
      enum: SupportedLanguages,
    })(target, propertyKey, descriptor);
  };
