import Image, { type StaticImageData } from "next/image";
import heart from "../../../public/images/auth-community.jpg";
import children from "../../../public/images/gallery-children.jpg";
import hands from "../../../public/images/gallery-hands.jpg";
import learning from "../../../public/images/gallery-learning.jpg";
import together from "../../../public/images/gallery-together.jpg";
import volunteer from "../../../public/images/gallery-volunteer.jpg";
import young from "../../../public/images/gallery-young.jpg";

const photos: { src: StaticImageData; alt: string; caption: string; className: string }[] = [
  { src: volunteer, alt: "A volunteer in a bright volunteer shirt at a community event", caption: "Volunteers on the ground", className: "md:col-span-2 md:row-span-2" },
  { src: children, alt: "Smiling children waving at the camera", caption: "The smiles we work for", className: "" },
  { src: hands, alt: "Many hands joined together in a circle", caption: "Stronger together", className: "" },
  { src: learning, alt: "A volunteer helping children with a learning activity", caption: "Education support", className: "" },
  { src: young, alt: "Two young boys playing in front of a historic building", caption: "Childhood worth protecting", className: "" },
  { src: together, alt: "Hands stacked together as a sign of teamwork", caption: "Every hand helps", className: "md:col-span-2" },
  { src: heart, alt: "Hands painted red forming a heart shape", caption: "Kindness, shared", className: "col-span-2" },
];

export function Gallery() {
  return (
    <section className="bg-secondary/45 py-20 sm:py-24" aria-labelledby="gallery-heading">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Community in action</p>
          <h2 id="gallery-heading" className="section-title mt-3">
            Moments that make it worth it
          </h2>
          <p className="section-lead mx-auto">
            Behind every event are people giving a few hours of their week. These are the moments that bring them back.
          </p>
        </div>
        <div className="mt-12 grid auto-rows-[200px] grid-cols-2 gap-3 sm:auto-rows-[230px] sm:gap-4 md:grid-cols-4">
          {photos.map((photo) => (
            <figure key={photo.caption} className={`group relative overflow-hidden rounded-2xl bg-muted ${photo.className}`}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-sm font-medium text-white">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">Photos: Unsplash contributors (Unsplash License).</p>
      </div>
    </section>
  );
}
