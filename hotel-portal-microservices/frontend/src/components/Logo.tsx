import Image from 'next/image';

interface LogoProps {
  size?: number;
  variant?: 'sidebar' | 'header' | 'default';
}

export default function Logo({ size = 64, variant = 'default' }: LogoProps) {
  return (
    <div className="flex items-center justify-center">
      <Image
        src="/logo_app.png"
        alt="Checkin Express Logo"
        width={size}
        height={size}
        priority
      />
    </div>
  );
} 