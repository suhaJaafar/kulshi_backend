import { PickType } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";

export class CreateUserDto extends PickType(User, [
  "givenName",
  "familyName",
  "gender",
  "email",
  "userDevices",
]) {}
