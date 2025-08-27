'use client';

import { Button } from "@/components/ui/button";
import { followUser, unfollowUser } from "@/app/actions/follow";
import { useState } from "react";
import { toast } from "sonner";

interface FollowButtonProps {
  targetUserId: string;
  initialIsFollowing: boolean;
  className?: string;
}

export function FollowButton({ targetUserId, initialIsFollowing, className }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoading, setIsLoading] = useState(false);


  const handleFollowAction = async () => {
    setIsLoading(true);
    try {
      if (isFollowing) {
        await unfollowUser(targetUserId);
        setIsFollowing(false);
        toast.success("Unfollowed successfully");
      } else {
        await followUser(targetUserId);
        setIsFollowing(true);
        toast.success("Following successfully");
      }
    } catch (error: any) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      size="sm"
      onClick={handleFollowAction}
      disabled={isLoading}
      className={className}
    >
      {isFollowing ? "Unfollow" : "Follow"}
    </Button>
  );
}
