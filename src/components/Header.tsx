"use client";
import Link from "next/link";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Header() {
  const [search, setSearch] = useState("");

  return (
    <header className="sticky top-0 z-50 bg-[#d0d0d0] shadow-sm border-b border-gray-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
        <Link href="/" className="text-2xl font-bold text-gray-800">
          RentEasy
        </Link>

        <div className="flex-1 max-w-md mx-6 relative">
          <input
            type="text"
            placeholder="Search by city, type, or price..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 text-sm rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 bg-white pr-10"
          />
          <FaSearch
            className="absolute right-3 top-3 text-gray-900 w-4 h-4 cursor-pointer"
            onClick={() => console.log(`Searching for: ${search}`)}
          />
        </div>

        <nav className="flex items-center space-x-6 text-gray- 700 font-medium">
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <Link href="/about" className="hover:text-black">
            About
          </Link>
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <Link href="/sign-in" className="hover:text-blue-600 transition">
              Sign In
            </Link>
          </SignedOut>
        </nav>
      </div>
    </header> 
  );
}
