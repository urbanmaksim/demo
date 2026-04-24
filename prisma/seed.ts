import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.timeEntry.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectPart.deleteMany();
  await prisma.project.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash('Password123!', 10);
  const [admin, manager, estimator, viewer] = await Promise.all([
    prisma.user.create({ data: { name: 'Adminas', email: 'admin@prim.lt', passwordHash: hash, role: 'ADMIN' } }),
    prisma.user.create({ data: { name: 'Vadovas', email: 'manager@prim.lt', passwordHash: hash, role: 'MANAGER' } }),
    prisma.user.create({ data: { name: 'Sąmatininkas', email: 'estimator@prim.lt', passwordHash: hash, role: 'ESTIMATOR' } }),
    prisma.user.create({ data: { name: 'Stebėtojas', email: 'viewer@prim.lt', passwordHash: hash, role: 'VIEWER' } })
  ]);

  const project = await prisma.project.create({
    data: {
      projectNumber: 'PR-00001',
      title: 'Vilniaus biuro apsauga',
      objectAddress: 'Vilnius, Gedimino pr. 1',
      clientName: 'UAB Klientas',
      clientEmail: 'client@example.com',
      dueDate: new Date(Date.now() + 7 * 86400000),
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      createdById: admin.id,
      assignedManagerId: manager.id,
      notes: 'Skubus pasiūlymas',
      projectParts: {
        create: [
          { type: 'FIRE', title: 'Gaisro signalizacija', assignedToId: estimator.id, status: 'IN_PROGRESS', startedAt: new Date(), actualMinutes: 90 },
          { type: 'CCTV', title: 'CCTV', assignedToId: manager.id, status: 'NOT_STARTED' }
        ]
      }
    }
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Patikrinti el. paštą dėl kliento klausimų',
        description: 'Atsakyti iki dienos pabaigos',
        sourceType: 'EMAIL_FORWARD',
        projectId: project.id,
        assignedToId: estimator.id,
        createdById: manager.id,
        dueDate: new Date(Date.now() + 86400000),
        reminderAt: new Date(Date.now() + 3600000),
        sourceEmailFrom: 'client@example.com',
        sourceEmailSubject: 'Papildomi klausimai',
        sourceEmailReceivedAt: new Date(),
        priority: 'NORMAL',
        status: 'NEW'
      },
      {
        title: 'Atnaujinti medžiagų kainas',
        sourceType: 'MANUAL',
        assignedToId: manager.id,
        createdById: admin.id,
        dueDate: new Date(Date.now() - 86400000),
        priority: 'URGENT',
        status: 'IN_PROGRESS'
      }
    ]
  });

  console.log('Seed complete');
}

main().finally(() => prisma.$disconnect());
