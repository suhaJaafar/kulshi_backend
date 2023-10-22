import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { CreateBundleDto } from "@app/dto/create-bundle.dto";

export class UpdateBundleDto extends PartialType(
  OmitType(CreateBundleDto, ["shopId"]),
) {}

export class UpdateBundleAsAdminDto extends IntersectionType(
  // Partial Dto without shopId
  PartialType(OmitType(CreateBundleDto, ["shopId"])),
  // Only shopId is required for admins
  PickType(CreateBundleDto, ["shopId"]),
) {}
