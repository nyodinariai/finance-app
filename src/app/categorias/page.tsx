import { prisma } from "@/lib/prisma";
import { CategoriesManager, CategoryCreateDialog, CategoryGroupCreateDialog } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const [categories, groups] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { group: "asc" }, { name: "asc" }] }),
    prisma.categoryGroup.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] })
  ]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader
        eyebrow="Categorias"
        title="Categorias"
        description="Organize receitas e despesas em grupos e categorias."
        action={(
          <div className="flex flex-wrap items-center gap-2">
            <CategoryGroupCreateDialog />
            <CategoryCreateDialog groups={groups} />
          </div>
        )}
      />
      <SectionCard title="Grupos e categorias" description="A primeira linha indica o grupo; as linhas abaixo mostram as categorias vinculadas.">
        <CategoriesManager categories={categories} groups={groups} />
      </SectionCard>
    </div>
  );
}
