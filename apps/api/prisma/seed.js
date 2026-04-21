const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const categories = [
    { slug: 'security',       label: 'Segurança',          color: '#EF4444', icon: 'shield-alert' },
    { slug: 'traffic',        label: 'Trânsito',            color: '#F97316', icon: 'car-crash' },
    { slug: 'infrastructure', label: 'Infraestrutura',      color: '#EAB308', icon: 'hard-hat' },
    { slug: 'disaster',       label: 'Desastre Natural',    color: '#3B82F6', icon: 'cloud-lightning' },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where:  { slug: cat.slug },
      update: cat,
      create: cat,
    })
  }

  console.log('Seed concluído — categorias inseridas.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
