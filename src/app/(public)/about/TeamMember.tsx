"use client";
// components/TeamMember.tsx
import Image from 'next/image';
import { useState } from 'react';
import { FaLinkedin, FaTwitter, FaGithub, FaBehance, FaInstagram } from 'react-icons/fa';

interface TeamMemberProps {
  name: string;
  role: string;
  imageUrl?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    behance?: string;
    instagram?: string;
  };
}

export default function TeamMember({ 
  name, 
  role, 
  imageUrl,
  socialLinks = {}
}: TeamMemberProps) {
  // A photo that fails to load (a missing file) shows the person's initials instead of a broken image.
  const [broken, setBroken] = useState(false);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  return (
    <div className="group rounded-3xl border border-stc-border bg-stc-bg p-8 text-center transition-[translate] duration-300 hover:-translate-y-1 hover:border-stc-royal motion-reduce:transition-none">
      {/* Avatar with hover effect */}
      <div className="size-28 mx-auto mb-4 rounded-full overflow-hidden border-2 border-white group-hover:border-stc-cyan transition-colors duration-300 relative">
        {imageUrl && !broken ? (
          <Image
            src={imageUrl}
            alt={`Photo of ${name}`}
            onError={() => setBroken(true)}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="w-full h-full bg-stc-cyan-soft flex items-center justify-center" aria-hidden="true">
            <span className="text-2xl font-bold text-stc-accent">
              {initials}
            </span>
          </div>
        )}
      </div>

      {/* Member Info */}
      <h3 className="text-lg font-bold mb-1">{name}</h3>
      <p className="text-stc-accent mb-4">{role}</p>

      {/* Social Links - Appear on hover */}
      <div className="flex justify-center space-x-3 transition-opacity duration-300">
        {socialLinks.linkedin && (
          <a 
            href={socialLinks.linkedin} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-stc-muted hover:text-stc-accent transition-colors"
            aria-label={`${name}'s LinkedIn (opens in a new tab)`}
          >
            <FaLinkedin size={18} />
          </a>
        )}
        {socialLinks.twitter && (
          <a 
            href={socialLinks.twitter} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-stc-muted hover:text-stc-accent transition-colors"
            aria-label={`${name}'s Twitter (opens in a new tab)`}
          >
            <FaTwitter size={18} />
          </a>
        )}
        {socialLinks.github && (
          <a 
            href={socialLinks.github} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-stc-muted hover:text-stc-accent transition-colors"
            aria-label={`${name}'s GitHub (opens in a new tab)`}
          >
            <FaGithub size={18} />
          </a>
        )}
        {socialLinks.behance && (
          <a 
            href={socialLinks.behance} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-stc-muted hover:text-stc-accent transition-colors"
            aria-label={`${name}'s Behance (opens in a new tab)`}
          >
            <FaBehance size={18} />
          </a>
        )}
        {socialLinks.instagram && (
          <a 
            href={socialLinks.instagram} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-stc-muted hover:text-stc-accent transition-colors"
            aria-label={`${name}'s Instagram (opens in a new tab)`}
          >
            <FaInstagram size={18} />
          </a>
        )}
      </div>
    </div>
  );
}