import { Quote } from "lucide-react";
import Image, { type StaticImageData } from "next/image";

/** Two-column layout for login and registration: form on the left, photo story on the right. */
export function AuthShell({
  title,
  subtitle,
  image,
  imageAlt,
  quote,
  children,
}: {
  title: string;
  subtitle: string;
  image: StaticImageData;
  imageAlt: string;
  quote: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page grid flex-1 items-stretch gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-16">
      <div className="mx-auto flex w-full max-w-md flex-col justify-center animate-fade-up">
        <h1 className="text-4xl font-semibold sm:text-[2.75rem]">{title}</h1>
        <p className="mt-3 text-muted-foreground">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden min-h-[36rem] overflow-hidden rounded-[2rem] lg:block">
        <Image src={image} alt={imageAlt} fill placeholder="blur" sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/20 to-transparent dark:from-black/85" />
        <figure className="absolute right-8 bottom-8 left-8 text-white">
          <Quote className="size-8 text-coral" />
          <blockquote className="mt-3 font-heading text-2xl leading-snug">{quote}</blockquote>
          <figcaption className="mt-4 text-sm text-white/70">Kindred - Small Acts. Stronger Communities.</figcaption>
        </figure>
      </div>
    </div>
  );
}
