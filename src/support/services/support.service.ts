import { BadRequestException, Injectable } from "@nestjs/common";
import { SupportRequestDto } from "@app/dto/support-request.dto";
import { MailerService } from "@nestjs-modules/mailer";
import { SupportedLanguages, ValidationConstraint } from "@app/enums";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class SupportService {
  constructor(private readonly mailerService: MailerService) {}

  async sendSupportEmail(
    {
      name,
      message,
      subject,
      email,
      countryCode,
      phoneNumber,
    }: SupportRequestDto,
    lang: SupportedLanguages,
  ) {
    if (!email && !(phoneNumber && countryCode)) {
      const message = "Email or phone number is required";
      const constraint = ValidationConstraint.IsRequired;
      throw new BadRequestException(
        GenericValidationError.errorFrom<SupportRequestDto>([
          { property: "email", message, constraint },
          { property: "phoneNumber", message, constraint },
          { property: "countryCode", message, constraint },
        ]),
      );
    }
    const contactInfo: { email?: string; phone?: string } = {};
    if (email) contactInfo.email = email;
    if (phoneNumber && countryCode)
      contactInfo.phone = `+${countryCode}${phoneNumber}`;
    const title =
      lang === SupportedLanguages.Arabic
        ? "كلشي - طلب مساعدة"
        : "Kulshi - Support Request";
    await this.mailerService.sendMail({
      to: "info@kulshiapp.com",
      subject,
      template: "support-request",
      context: {
        ...contactInfo,
        title,
        name,
        message,
        arabic: lang === SupportedLanguages.Arabic,
      },
    });
  }
}
