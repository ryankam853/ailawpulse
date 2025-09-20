import { prisma } from '../backend/src/utils/prisma';

async function printAllUsers() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      role: true,
      isLawyer: true
    }
  });
  console.log('所有用戶：');
  users.forEach(user => {
    console.log(user);
  });
  await prisma.$disconnect();
}

printAllUsers(); 