import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({
  name,
  image,
  className,
}: {
  name?: string | null;
  image?: string | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("size-9 ring-2 ring-background", className)}>
      {image ? <AvatarImage src={image} alt={name ?? "User photo"} referrerPolicy="no-referrer" className="object-cover" /> : null}
      <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
