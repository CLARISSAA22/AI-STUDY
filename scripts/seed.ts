import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL
})

async function main() {
    const email = 'admin@admin.com'
    const password = 'Admin123@'

    // Check if admin already exists
    const existing = await prisma.user.findUnique({
        where: { email }
    })

    if (existing) {
        console.log('Admin user already exists')
        return
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash(password, 10)

    const admin = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name: 'Admin',
            role: 'admin',
            isApproved: true
        }
    })

    console.log('✅ Admin user created successfully!')
    console.log('Email:', email)
    console.log('Password:', password)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
