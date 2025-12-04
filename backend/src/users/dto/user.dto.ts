import { IsString, IsOptional, MaxLength, IsUrl } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}

export class UserProfileDto {
  id!: string;
  email!: string;
  displayName!: string;
  bio?: string;
  avatarUrl?: string;
  followerCount!: number;
  followingCount!: number;
  isFollowing?: boolean;
  createdAt!: Date;
}
