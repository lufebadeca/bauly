"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFollowers, getFollowing } from "@/app/actions/follow";
import { useState } from "react";
import Link from "next/link";

interface User {
  id: string;
  nombre: string;
  apellido: string;
  photo_profile?: string;
}

interface ApiUser {
  id: string;
  nombre: string;
  apellido: string;
  photo_profile?: string;
  [key: string]: any; // Para otros campos que puedan venir de la API
}

interface FollowersModalProps {
  userId: string;
  type: "followers" | "following";
  count: number;
}

export function FollowersModal({ userId, type, count }: FollowersModalProps) {

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const response =
        type === "followers"
          ? await getFollowers(userId)
          : await getFollowing(userId);

      if (Array.isArray(response)) {
        const validUsers: User[] = response.map((user: ApiUser) => ({
          id: String(user.id),
          nombre: String(user.nombre),
          apellido: String(user.apellido),
          photo_profile: user.photo_profile
            ? String(user.photo_profile)
            : undefined,
        }));
        setUsers(validUsers);
      } else {
        console.error("Invalid response format");
        setUsers([]);
      }
    } catch (error) {
      console.error("Error loading users:", error);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="text-sm font-medium"
          onClick={loadUsers}
        >
          {count} {type}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="capitalize">{type}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {isLoading ? (
            <div className="text-center">Loading...</div>
          ) : (
            users.map((user) => (
              <div key={user.id} className="flex items-center gap-4 px-4">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={
                      user.photo_profile
                        ? user.photo_profile.includes("http") ||
                          user.photo_profile.includes("googleusercontent")
                          ? user.photo_profile
                          : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${user.photo_profile}`
                        : "/default-avatar.png"
                    }
                  />
                  <AvatarFallback>
                    {user.nombre[0]}
                    {user.apellido[0]}
                  </AvatarFallback>
                </Avatar>
                <Link
                  href={`/profile/${user.id}`}
                  className="flex-grow hover:underline"
                >
                  {user.nombre} {user.apellido}
                </Link>
              </div>
            ))
          )}
          {!isLoading && users.length === 0 && (
            <div className="text-center text-muted-foreground">
              No {type} yet
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
