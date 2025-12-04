import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/user.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string, currentUserId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, status: 'active' },
      include: {
        _count: {
          select: {
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    let isFollowing = false;
    if (currentUserId && currentUserId !== userId) {
      const follow = await this.prisma.userFollow.findUnique({
        where: {
          followerId_followeeId: {
            followerId: currentUserId,
            followeeId: userId,
          },
        },
      });
      isFollowing = !!follow;
    }

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      followerCount: user._count.followers,
      followingCount: user._count.following,
      isFollowing,
      createdAt: user.createdAt,
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateProfileDto,
      include: {
        _count: {
          select: {
            followers: true,
            following: true,
          },
        },
      },
    });

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      followerCount: user._count.followers,
      followingCount: user._count.following,
      createdAt: user.createdAt,
    };
  }

  async followUser(followerId: string, followeeId: string) {
    if (followerId === followeeId) {
      throw new ConflictException('Cannot follow yourself');
    }

    // Check if followee exists
    const followee = await this.prisma.user.findUnique({
      where: { id: followeeId, status: 'active' },
    });

    if (!followee) {
      throw new NotFoundException('User not found');
    }

    // Check if already following
    const existingFollow = await this.prisma.userFollow.findUnique({
      where: {
        followerId_followeeId: {
          followerId,
          followeeId,
        },
      },
    });

    if (existingFollow) {
      throw new ConflictException('Already following this user');
    }

    await this.prisma.userFollow.create({
      data: {
        followerId,
        followeeId,
      },
    });

    return { message: 'Successfully followed user' };
  }

  async unfollowUser(followerId: string, followeeId: string) {
    const follow = await this.prisma.userFollow.findUnique({
      where: {
        followerId_followeeId: {
          followerId,
          followeeId,
        },
      },
    });

    if (!follow) {
      throw new NotFoundException('Not following this user');
    }

    await this.prisma.userFollow.delete({
      where: {
        followerId_followeeId: {
          followerId,
          followeeId,
        },
      },
    });

    return { message: 'Successfully unfollowed user' };
  }

  async getFollowers(userId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const [followers, total] = await Promise.all([
      this.prisma.userFollow.findMany({
        where: { followeeId: userId },
        include: {
          follower: {
            select: {
              id: true,
              displayName: true,
              bio: true,
              avatarUrl: true,
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.userFollow.count({
        where: { followeeId: userId },
      }),
    ]);

    return {
      data: followers.map(f => f.follower),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }

  async getFollowing(userId: string, paginationDto: PaginationDto) {
    const { offset = 0, limit = 20 } = paginationDto;

    const [following, total] = await Promise.all([
      this.prisma.userFollow.findMany({
        where: { followerId: userId },
        include: {
          followee: {
            select: {
              id: true,
              displayName: true,
              bio: true,
              avatarUrl: true,
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.userFollow.count({
        where: { followerId: userId },
      }),
    ]);

    return {
      data: following.map(f => f.followee),
      total,
      offset,
      limit,
      hasMore: offset + limit < total,
    };
  }
}
