import { prisma } from "@/lib/prisma";
import { ensureCategoryGroups } from "@/app/actions";
import { CategoriesManager, CategoryGroupCreateDialog } from "@/components/finance/forms";
import { PageHeader } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await ensureCategoryGroups();

  const [categories, groups] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { group: "asc" }, { name: "asc" }] }),
    prisma.categoryGroup.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] })
  ]);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Categorias"
        title="Categorias"
        description="Crie o grupo primeiro. As categorias herdam o tipo do grupo."
        action={<CategoryGroupCreateDialog />}
      />
      <CategoriesManager categories={categories} groups={groups} />
    </div>
  );
}
