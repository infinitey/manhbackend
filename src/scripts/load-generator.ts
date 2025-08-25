import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// Simulates high-volume posting of vitals for a given worker
// Usage: ts-node src/scripts/load-generator.ts worker-1 1000 5
// args: workerId, totalRecords, qps

async function main() {
  const workerId = process.argv[2] ?? 'worker-1';
  const total = Number(process.argv[3] ?? 1000);
  const qps = Number(process.argv[4] ?? 5); // inserts per second
  const prisma = new PrismaClient();
  const mode = (process.argv[5] ?? 'api').toLowerCase(); // 'api' | 'db'
  const apiBase = process.env.API_BASE_URL ?? 'http://localhost:3001';

  let created = 0;
  const intervalMs = Math.max(1, Math.floor(1000 / qps));

  await prisma.$connect();
  console.log(
    `Starting load: workerId=${workerId}, total=${total}, qps=${qps}, mode=${mode}`,
  );
  await new Promise<void>((resolve) => {
    // eslint-disable-next-line prefer-const
    let timer: ReturnType<typeof setInterval>;
    const tick = async () => {
      const remaining = total - created;
      if (remaining <= 0) {
        clearInterval(timer);
        resolve();
        return;
      }
      const batchSize = Math.min(qps, remaining);
      const data = Array.from({ length: batchSize }).map(() => ({
        workerId,
        heartRate: 60 + Math.floor(Math.random() * 60),
        temperature: Number((36 + Math.random() * 1.5).toFixed(1)),
      }));
      try {
        if (mode === 'db') {
          await prisma.vital.createMany({ data });
        } else {
          await Promise.all(
            data.map((row) =>
              fetch(`${apiBase}/vitals`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(row),
              }).then((r) => {
                if (!r.ok) {
                  return r.text().then((t) => Promise.reject(new Error(t)));
                }
              }),
            ),
          );
        }
        created += batchSize;
      } catch (e) {
        console.error('Insert error:', e);
      }
    };
    timer = setInterval(() => {
      void tick();
    }, intervalMs);
  });

  await prisma.$disconnect();
  console.log(`Done. Inserted ${created} rows.`);
}

void main();
