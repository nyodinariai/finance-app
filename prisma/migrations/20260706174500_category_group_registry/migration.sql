CREATE TABLE "CategoryGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "CategoryType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CategoryGroup_pkey" PRIMARY KEY ("id")
);

INSERT INTO "CategoryGroup" ("id", "name", "type")
SELECT
  'cg_' || md5("group" || ':' || "type"::text),
  "group",
  "type"
FROM "Category"
GROUP BY "group", "type";

CREATE UNIQUE INDEX "CategoryGroup_name_type_key" ON "CategoryGroup"("name", "type");
