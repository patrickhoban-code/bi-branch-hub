import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const users = [
  {
    email: 'jarred.duplessis@bibranch.com',
    name: 'Jarred',
    role: 'CEO',
    password: null,
  },
  {
    email: 'amber.duplessis@bibranch.com',
    name: 'Amber',
    role: 'Operations',
    password: null,
  },
  {
    email: 'patrick.hoban@bibranch.com',
    name: 'Patrick',
    role: 'Developer',
    password: null,
  },
]

async function main() {
  console.log('Seeding database...')

  for (const user of users) {
    const existingUser = await prisma.user.findUnique({
      where: { email: user.email },
    })

    if (existingUser) {
      console.log(`User ${user.email} already exists, skipping...`)
    } else {
      await prisma.user.create({
        data: user,
      })
      console.log(`Created user: ${user.email}`)
    }
  }

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
