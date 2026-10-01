import { PrismaClient } from "@prisma/client";

/**
 * The seed dates its feedback from the day it ran, so the demo data gets a day
 * older every day. After a few weeks the dashboard says nothing arrived this
 * week and the trends page finds no spike.
 *
 * This moves every item in the demo workspace forward by whole days, until the
 * newest one is from the last 24 hours. Classification, themes, embeddings and
 * the gaps between items stay as they are.
 *
 * Usage: npm run db:refresh-dates [workspace name]
 */
const prisma = new PrismaClient();
const DAY_MS = 86_400_000;

async function main() {
  const name = process.argv[2] ?? "Northwind Software";

  const workspace = await prisma.workspace.findFirst({ where: { name }, select: { id: true } });
  if (!workspace) {
    console.error(`No workspace called "${name}".`);
    process.exit(1);
  }

  const newest = await prisma.feedback.aggregate({
    where: { workspaceId: workspace.id },
    _max: { createdAt: true },
  });
  const latest = newest._max.createdAt;
  if (!latest) {
    console.log("That workspace has no feedback.");
    return;
  }

  const days = Math.floor((Date.now() - latest.getTime()) / DAY_MS);
  if (days < 1) {
    console.log("The newest item is already from the last 24 hours. Nothing to do.");
    return;
  }

  const moved = await prisma.$executeRaw`
    UPDATE "Feedback"
    SET "createdAt" = "createdAt" + make_interval(days => ${days}::int)
    WHERE "workspaceId" = ${workspace.id}
  `;

  console.log(`Moved ${moved} items forward by ${days} days.`);
  console.log("Saved reports keep their old figures. Make a new one from the Reports page.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
