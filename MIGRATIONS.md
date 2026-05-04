# Database Migrations Guide

This document explains how to use TypeORM migrations in the TwoD-API project.

## Overview

The project uses TypeORM migrations to manage database schema changes. All entity definitions are located in `src/entities/` and migrations are stored in `src/migrations/`.

## Available Commands

### Generate a Migration

Automatically generate a migration based on changes to your entities:

```bash
npm run migration:generate src/migrations/MigrationName
```

This command compares your entities with the current database schema and generates a migration file with the necessary SQL statements.

### Create an Empty Migration

Create an empty migration file that you can manually edit:

```bash
npm run migration:create src/migrations/MigrationName
```

### Run Migrations

Apply all pending migrations to the database:

```bash
npm run migration:run
```

### Revert Last Migration

Revert the most recently executed migration:

```bash
npm run migration:revert
```

## Configuration Files

- **src/data-source.ts**: TypeORM DataSource configuration used by migration commands
- **src/app.module.ts**: NestJS TypeORM module configuration for runtime

## Environment Variables

Ensure your `.env` file contains the following database connection variables:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=twod
```

## Current Migration

The initial migration `1768360578687-InitialMigration.ts` has been generated based on all entities in the project:

- action-adset.entity.ts
- adset.entity.ts
- bank-account.entity.ts
- cache-painel.entity.ts
- campaign-metrics.entity.ts
- campaign.entity.ts
- company.entity.ts
- country.entity.ts
- deposit.entity.ts
- feature-flags.entity.ts
- info-user.entity.ts
- investment-company.entity.ts
- investment-round.entity.ts
- investment-status.entity.ts
- investor.entity.ts
- log-adset.entity.ts
- meta.entity.ts
- metric.entity.ts
- nicho.entity.ts
- permission-profile.entity.ts
- permission.entity.ts
- profile.entity.ts
- project.entity.ts
- report-type.entity.ts
- report.entity.ts
- rules-price.entity.ts
- short-url.entity.ts
- sites.entity.ts
- social-media.entity.ts
- status-adset.entity.ts
- user.entity.ts
- withdraw.entity.ts

## Best Practices

1. **Always generate migrations** after making changes to entities
2. **Review generated migrations** before running them
3. **Never modify** entities and database schema directly in production
4. **Test migrations** in a development environment first
5. **Commit migrations** to version control along with entity changes
6. **Keep synchronize: false** in production to prevent automatic schema changes

## Schema Organization

The database uses two main schemas:
- `main_painel`: Main application tables
- `investor`: Investor-related tables

## Troubleshooting

### Migration Generation Fails

If migration generation fails, ensure:
- Database connection is working
- All entities are properly decorated with TypeORM decorators
- Environment variables are correctly set

### Migration Run Fails

If migration execution fails:
- Check database user permissions
- Review migration SQL for syntax errors
- Ensure database schema exists
- Verify no conflicting changes were made directly to the database

## Additional Resources

- [TypeORM Migrations Documentation](https://typeorm.io/migrations)
- [NestJS TypeORM Documentation](https://docs.nestjs.com/techniques/database)
