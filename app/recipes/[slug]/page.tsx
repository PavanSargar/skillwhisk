import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeConfigurator } from "@/app/components/recipe-configurator";
import { SaveRecipeButton } from "@/app/components/recipe-utilities";
import { StructuredData } from "@/app/components/structured-data";
import { getRecipe, recipes } from "@/lib/catalog";
import { categories } from "@/lib/catalog/recipes";
import { pageMetadata, siteOrigin } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return recipes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const recipe = getRecipe((await params).slug);
  if (!recipe) return {};
  return pageMetadata(`/recipes/${recipe.slug}`, recipe.title, recipe.summary);
}

export default async function RecipePage({ params }: PageProps) {
  const recipe = getRecipe((await params).slug);
  if (!recipe) notFound();
  const category = categories[recipe.category];

  return (
    <main id="main-content" className="page-shell recipe-page" tabIndex={-1}>
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Recipes", item: siteOrigin.href },
          { "@type": "ListItem", position: 2, name: recipe.title, item: new URL(`/recipes/${recipe.slug}`, siteOrigin).href },
        ],
      }} />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/#recipes">Recipes</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/#category-${recipe.category}`}>{category.name}</Link>
      </nav>
      <header className="recipe-intro recipe-heading">
        <div>
          <h1>{recipe.title}</h1>
          <p>{recipe.summary}</p>
        </div>
        <SaveRecipeButton slug={recipe.slug} />
      </header>
      <RecipeConfigurator key={recipe.slug} recipe={recipe} />
    </main>
  );
}
