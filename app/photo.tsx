import Image from "next/image";
const captions = {
  hills: "A train weaving between green tea hills",
  bag: "A travel bag packed for the road",
  hero: "A jeep follows a mountain road above a forested valley",
  ridge: "A lone hiker looking towards the peaks",
  train: "Looking out from a train at the hills",
  sea: "Sunlight on a turquoise stretch of coast",
  group: "Friends sharing a laugh on a road trip",
  camp: "A tent glowing among the trees",
  stay: "A quiet pool at a forest retreat",
  river: "Kayaks on a mountain river",
  couple: "Two travellers walking by the sea",
  market: "Chai being poured at a local stall",
  road: "The open road seen through a jeep windscreen",
};
export type Scene = keyof typeof captions;
export function Photo({
  scene,
  sizes = "(min-width:768px) 45vw, 100vw",
  eager = false,
  decorative = false,
}: {
  scene: Scene;
  sizes?: string;
  eager?: boolean;
  decorative?: boolean;
}) {
  return (
    <Image
      src={"/frames/" + scene + ".webp"}
      alt={decorative ? "" : captions[scene]}
      fill
      sizes={sizes}
      preload={eager}
      loading={scene === "hero" ? "eager" : undefined}
      fetchPriority={scene === "hero" ? "high" : undefined}
      className="frame"
    />
  );
}
