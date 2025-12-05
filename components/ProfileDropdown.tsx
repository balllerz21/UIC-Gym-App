"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { User, Settings, LogOut, UserCircle, HelpCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { onAuthChanged, signOut } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";

export default function ProfileDropdown() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("Loading...");

  useEffect(() => {
    const unsubscribe = onAuthChanged((user: FirebaseUser | null) => {
      if (!user) {
        setEmail("Not signed in");
        return;
      }

      // Extract the email from any possible provider
      const resolvedEmail =
        user.email ||
        user.providerData?.[0]?.email ||
        (user as any)?._tokenResponse?.email ||
        "Unknown Email";

      setEmail(resolvedEmail);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
<<<<<<< HEAD
      setUserEmail("");
      router.replace('/');

      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/');
      }
    } catch (error) {
      console.error('Error signing out:', error);
      router.replace('/');
=======
      router.push("/");
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "/");
      }
    } catch (err) {
      throw err
>>>>>>> origin/main
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="focus:outline-none">
          <Avatar
            className="w-10 h-10 cursor-pointer hover:opacity-80 transition-opacity"
            style={{ backgroundColor: "#0033A0" }}
          >
            <AvatarFallback className="text-white">
              <User className="w-5 h-5" />
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 bg-white">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">My Account</p>
            <p className="text-xs leading-none text-muted-foreground">
              {email}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => router.push("/profile")}>
          <UserCircle className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/settings')}>
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => router.push("/help")}>
          <HelpCircle className="mr-2 h-4 w-4" />
          <span>Help & Support</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          className="text-red-600 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
