import { PartialType } from "@nestjs/swagger";
import { CreateUserDto } from "@app/dto/create-user.dto";

export class UpdateUserDto extends PartialType(CreateUserDto) {}
