import { prisma } from "../src/lib/db";
import { CURRICULUM_28_DAYS } from "../src/data/curriculum";

async function main() {
  for (const lesson of CURRICULUM_28_DAYS) {
    const contentJson = JSON.stringify(lesson.content);
    await prisma.dailyLesson.upsert({
      where: { dayNumber: lesson.dayNumber },
      update: {
        weekNumber: lesson.weekNumber,
        skill: lesson.skill,
        title: lesson.title,
        topic: lesson.topic,
        targetMinutes: lesson.targetMinutes,
        contentJson,
      },
      create: {
        dayNumber: lesson.dayNumber,
        weekNumber: lesson.weekNumber,
        skill: lesson.skill,
        title: lesson.title,
        topic: lesson.topic,
        targetMinutes: lesson.targetMinutes,
        contentJson,
      },
    });
  }

  const count = await prisma.dailyLesson.count();
  console.log(`Seeded ${count} daily lessons.`);
}

main()
  .catch((err) => {
    console.error("Error seeding database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
