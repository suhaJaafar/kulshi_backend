import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import {
  CreateBundleAsAdminDto,
  CreateBundleDto,
} from "@app/dto/create-bundle.dto";

export class UpdateBundleDto extends PartialType(CreateBundleDto) {}

export class UpdateBundleAsAdminDto extends IntersectionType(
  // Partial Dto without shopId
  PartialType(OmitType(CreateBundleAsAdminDto, ["shopId"])),
  // Only shopId is required for admins
  PickType(CreateBundleAsAdminDto, ["shopId"]),
) {}
