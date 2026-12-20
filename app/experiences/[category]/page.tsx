import { Photo } from "../../photo";
import { categories, scenes } from "../../content";
import { notFound } from "next/navigation";
import Link from "next/link";
type Props = { params: Promise<{ category: string }> };
export async function generateMetadata({ params }: Props) {
  return { title: (await params).category + " travel" };
}
export default async function Experience({ params }: Props) {
  const { category } = await params;
  if (!Object.hasOwn(categories, category)) notFound();
  return (
    <main className="shell split intro">
      <figure>
        <Photo scene={scenes[category]} eager />
      </figure>
      <div>
        <small>Experiences</small>
        <h1>{category} travel</h1>
        <p>{categories[category as keyof typeof categories]}</p>
        <Link className="pill" href={"/plan-my-trip?category=" + category}>
          Plan this trip →
        </Link>
      </div>
    </main>
  );
}
