# TwoD API - Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Core Modules](#core-modules)
5. [Integration Modules](#integration-modules)
6. [Database Entities](#database-entities)
7. [Features](#features)
8. [Setup and Installation](#setup-and-installation)
9. [API Documentation](#api-documentation)

---

## Project Overview

TwoD API is a comprehensive NestJS-based backend application designed to manage digital advertising campaigns, investor relations, user management, and various third-party integrations. The platform provides robust features for campaign metrics tracking, reporting, notification systems, and investment management.

### Key Objectives
- Manage advertising campaigns and track performance metrics
- Handle investor relations including deposits, withdrawals, and investment rounds
- Integrate with major advertising platforms (Meta, Google AdManager/ActiveView)
- Provide real-time notifications and email services
- Generate comprehensive reports and analytics
- Manage user authentication and authorization with role-based access control

---

## Technology Stack

### Core Framework
- **NestJS** v11.0.1 - Progressive Node.js framework
- **TypeScript** v5.7.3 - Type-safe JavaScript
- **Node.js** - Runtime environment

### Database
- **PostgreSQL** - Primary database
- **TypeORM** v0.3.25 - ORM for database management
- **Docker** - Containerization for PostgreSQL

### Authentication & Security
- **JWT (JSON Web Tokens)** - Token-based authentication
- **Passport.js** - Authentication middleware
- **bcrypt** - Password hashing

### External Integrations
- **Facebook Business SDK** - Meta/Facebook Ads integration
- **Google APIs** - Google AdManager and Google Auth
- **ElevenLabs** - AI voice synthesis
- **Mailgun** - Email delivery service
- **Nodemailer** - Email sending

### Additional Technologies
- **Socket.io** - Real-time WebSocket communication
- **Swagger/OpenAPI** - API documentation
- **New Relic** - Application performance monitoring
- **Cron/Schedule** - Scheduled task management
- **PDFKit** - PDF generation for reports
- **Fast-CSV** - CSV file handling

---

## Architecture

### Application Structure

```
TwoD-API/
├── src/
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts           # Root module
│   ├── cache/                  # Caching layer
│   ├── common/                 # Shared utilities and filters
│   ├── entities/               # Database entities (TypeORM)
│   ├── jobs/                   # Scheduled tasks (Cron jobs)
│   └── modules/                # Feature modules
│       ├── auth/               # Authentication & Authorization
│       ├── campaign-metrics/   # Campaign performance tracking
│       ├── enviroments/        # Environment configuration
│       ├── featureFlags/       # Feature flag management
│       ├── healthCheck/        # Health monitoring
│       ├── integrations/       # Third-party integrations
│       ├── investor/           # Investor management
│       ├── notify/             # Notification system
│       ├── profile/            # User profiles
│       ├── report/             # Report generation
│       ├── short-url/          # URL shortener
│       ├── sites/              # Site management
│       └── user/               # User management
├── init/                       # Database initialization scripts
├── test/                       # E2E tests
└── docker-compose.yaml         # Docker configuration
```

### Design Patterns
- **Module-based Architecture** - Organized by features
- **Repository Pattern** - Data access abstraction
- **Service Layer Pattern** - Business logic separation
- **Dependency Injection** - NestJS IoC container
- **Guard Pattern** - Route protection and authorization

---

## Core Modules

### 1. Authentication Module (`auth/`)
**Purpose**: Handles user authentication, authorization, and JWT token management

**Features**:
- JWT token generation and validation
- Password hashing and verification
- Role-based access control (RBAC)
- Token refresh mechanism
- Session management

**Key Components**:
- `AuthService` - Authentication logic
- `TokenService` - JWT token operations
- `JwtAuthGuard` - Route protection
- `JwtStrategy` - Passport JWT strategy

---

### 2. User Module (`user/`)
**Purpose**: Manages user accounts and user information

**Features**:
- User registration and creation
- User profile management
- List all users (with authorization)
- User information storage (InfoUser entity)
- Integration with authentication system

**Endpoints**:
- `POST /user` - Create new user
- `GET /user` - List all users
- Additional user management endpoints

---

### 3. Profile Module (`profile/`)
**Purpose**: Manages user profiles and permissions

**Features**:
- Profile creation and management
- Permission management
- Profile-based access control
- User profile retrieval

**Key Entities**:
- Profile
- Permission
- PermissionProfile

---

### 4. Campaign Metrics Module (`campaign-metrics/`)
**Purpose**: Tracks and manages advertising campaign performance metrics

**Features**:
- Campaign performance tracking
- Metrics collection and aggregation
- Historical data storage
- Real-time metrics updates
- Integration with advertising platforms

**Key Entities**:
- Campaign
- CampaignMetrics
- Adset
- ActionAdset
- LogAdset
- StatusAdset
- Metric

---

### 5. Report Module (`report/`)
**Purpose**: Generates various types of reports and exports

**Features**:
- Campaign performance reports
- PDF report generation
- CSV export functionality
- Custom report types
- Scheduled report generation

**Endpoints**:
- `GET /reports/:type` - Generate report by type

**Report Types**:
- Campaign metrics reports
- User activity reports
- Financial reports

---

### 6. Investor Module (`investor/`)
**Purpose**: Comprehensive investor relationship management

**Sub-modules**:

#### 6.1 Investor Management (`investor/investor/`)
- Investor account creation
- Investor profile management
- Investor authentication

#### 6.2 Company Management (`investor/company/`)
- Investment company information
- Company profiles
- Company-investor relationships

#### 6.3 Deposit Management (`investor/deposit/`)
- Track investor deposits
- Deposit history
- Deposit verification

#### 6.4 Withdrawal Management (`investor/withdraw/`)
- Process withdrawal requests
- Withdrawal history
- Withdrawal approval workflow

#### 6.5 Investment Rounds (`investor/rounds/`)
- Manage investment rounds
- Round status tracking
- Investor participation

#### 6.6 Investment Status (`investor/status/`)
- Track investment status
- Status updates
- Investment lifecycle management

#### 6.7 Main Panel (`investor/mainPainel/`)
- Investor dashboard
- Portfolio overview
- Performance metrics

**Key Entities**:
- Investor
- Company
- InvestmentCompany
- Deposit
- Withdraw
- InvestmentRound
- InvestmentStatus

---

### 7. Notification Module (`notify/`)
**Purpose**: Real-time notifications and email communications

**Sub-modules**:

#### 7.1 Email Service (`notify/email/`)
**Features**:
- Email template management (Handlebars)
- Transactional emails
- Email notifications
- SMTP configuration (Mailgun integration)

**Endpoints**:
- `POST /notify/sendEmail` - Send email

#### 7.2 Campaign Notifications (`notify/campaign/`)
**Features**:
- Campaign status notifications
- Performance alerts
- Real-time campaign updates

#### 7.3 WebSocket Gateway (`NotifyGateway`)
**Features**:
- Real-time push notifications
- WebSocket connections
- Event-driven notifications

---

### 8. Short URL Module (`short-url/`)
**Purpose**: URL shortening service for campaign links

**Features**:
- Create short URLs
- URL redirection
- Click tracking
- URL management (CRUD)

**Endpoints**:
- `POST /short-url` - Create short URL
- `GET /short-url` - List all short URLs
- `GET /:shortUrl` - Redirect to original URL
- `DELETE /short-url/:id` - Delete short URL

---

### 9. Sites Module (`sites/`)
**Purpose**: Manage websites/sites for advertising campaigns

**Features**:
- Site registration
- ActiveView integration for site metrics
- Site performance tracking
- User-specific site filtering

**Endpoints**:
- `GET /sites/active-view` - Get all ActiveView sites
- `GET /sites/active-view/user` - Get sites for specific user
- `GET /sites` - List all sites

---

### 10. Feature Flags Module (`featureFlags/`)
**Purpose**: Feature toggle system for gradual rollouts

**Features**:
- Enable/disable features dynamically
- A/B testing support
- Feature flag management
- User-specific feature flags

---

### 11. Health Check Module (`healthCheck/`)
**Purpose**: Application health monitoring

**Features**:
- Database connectivity check
- Service health status
- Uptime monitoring
- System diagnostics

---

### 12. Environment Module (`enviroments/`)
**Purpose**: Centralized configuration management

**Features**:
- Database credentials management
- CORS configuration
- Environment-specific settings
- Secure configuration loading

---

## Integration Modules

### 1. Meta Integration (`integrations/meta/`)
**Purpose**: Facebook/Meta Ads platform integration

**Features**:
- Campaign management via Meta API
- Ad set creation and management
- Performance metrics retrieval
- Audience targeting
- Ad creative management

**SDK**: Facebook Business SDK

---

### 2. ActiveView Integration (`integrations/active-view/`)
**Purpose**: Google AdManager/ActiveView integration

**Features**:
- Site inventory management
- Ad viewability metrics
- Report generation (KVP reports)
- SOAP API integration
- Site performance analytics

**Technologies**: 
- Google Auth Library
- Google APIs
- SOAP client

---

### 3. ElevenLabs Integration (`integrations/elevenLabs/`)
**Purpose**: AI-powered text-to-speech integration

**Features**:
- Voice synthesis
- Audio generation for campaigns
- Multiple voice options
- Audio file management

**SDK**: @elevenlabs/elevenlabs-js

---

## Database Entities

### User & Authentication
- **User** - User accounts
- **InfoUser** - Extended user information
- **Profile** - User profiles
- **Permission** - System permissions
- **PermissionProfile** - Profile-permission mapping

### Campaign Management
- **Campaign** - Advertising campaigns
- **CampaignMetrics** - Campaign performance data
- **Adset** - Ad sets within campaigns
- **ActionAdset** - Actions taken on ad sets
- **LogAdset** - Ad set activity logs
- **StatusAdset** - Ad set status tracking
- **Metric** - Performance metrics

### Investor Management
- **Investor** - Investor accounts
- **Company** - Investment companies
- **InvestmentCompany** - Company-investment relationship
- **Deposit** - Investor deposits
- **Withdraw** - Withdrawal requests
- **InvestmentRound** - Investment rounds
- **InvestmentStatus** - Investment status tracking

### System Entities
- **ShortUrl** - URL shortening records
- **Sites** - Website/site management
- **ReportType** - Report type definitions
- **Report** - Generated reports
- **FeatureFlags** - Feature toggles
- **CachePainel** - Cached dashboard data
- **Meta** - Meta platform data
- **SocialMedia** - Social media integrations
- **Country** - Country information
- **Nicho** - Market niches
- **Project** - Project management
- **RulesPrice** - Pricing rules

---

## Features

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Password encryption with bcrypt
- Token refresh mechanism
- Session management

### 2. Campaign Management
- Multi-platform campaign support (Meta, Google)
- Real-time performance tracking
- Automated metric collection
- Campaign status monitoring
- Ad set management

### 3. Investor Relations
- Complete investor lifecycle management
- Deposit and withdrawal tracking
- Investment round management
- Portfolio dashboards
- Financial reporting

### 4. Reporting & Analytics
- PDF report generation
- CSV data exports
- Custom report types
- Scheduled reports
- Real-time analytics

### 5. Real-time Notifications
- WebSocket-based push notifications
- Email notifications with templates
- Campaign alerts
- System notifications

### 6. Integrations
- Meta/Facebook Ads API
- Google AdManager/ActiveView
- ElevenLabs AI voice synthesis
- Mailgun email service

### 7. Utility Features
- URL shortening service
- Caching layer for performance
- Feature flag system
- Health monitoring
- Global exception handling

### 8. Scheduled Tasks
- Automated metric collection
- Scheduled report generation
- Data synchronization
- Cleanup jobs

---

## Setup and Installation

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL 15
- Docker and Docker Compose (optional)
- npm or yarn package manager

### Environment Variables
Create a `.env` file with the following variables:
```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5433
DATABASE_USER=two
DATABASE_PASSWORD=two
DATABASE_NAME=dbtwo

# Application
PORT=8080
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=1d

# Meta/Facebook
META_APP_ID=your-app-id
META_APP_SECRET=your-app-secret
META_ACCESS_TOKEN=your-access-token

# Google
GOOGLE_APPLICATION_CREDENTIALS=./google_credentials.json

# Email (Mailgun)
MAILGUN_API_KEY=your-mailgun-api-key
MAILGUN_DOMAIN=your-domain

# ElevenLabs
ELEVENLABS_API_KEY=your-elevenlabs-api-key

# New Relic
NEW_RELIC_LICENSE_KEY=your-newrelic-key
```

### Installation Steps

#### 1. Clone the repository
```bash
git clone <repository-url>
cd TwoD-API
```

#### 2. Install dependencies
```bash
npm install
```

#### 3. Setup PostgreSQL Database

**Using Docker Compose:**
```bash
docker-compose up -d
```

**Manual Setup:**
- Create database: `dbtwo`
- Run initialization scripts from `init/` folder
  - `01_create_tables_two.sql`
  - `02_insert_tables_two.sql`

#### 4. Configure Google Credentials
Place your Google service account credentials in `google_credentials.json`

#### 5. Run the application

**Development mode:**
```bash
npm run start:dev
```

**Production mode:**
```bash
npm run build
npm run start:prod
```

#### 6. Access API Documentation
Navigate to: `http://localhost:3001/api`

---

## API Documentation

### Swagger/OpenAPI
The API documentation is automatically generated and available at:
```
http://localhost:8080/api
```

### Main API Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh token
- `POST /auth/logout` - User logout

#### Users
- `POST /user` - Create user
- `GET /user` - List users

#### Campaigns
- `GET /campaign-metrics` - Get campaign metrics
- `POST /campaign-metrics` - Create campaign metrics

#### Reports
- `GET /reports/:type` - Generate report

#### Investor
- `POST /investor` - Create investor
- `GET /investor` - List investors
- `POST /investor/deposit` - Create deposit
- `POST /investor/withdraw` - Create withdrawal

#### Sites
- `GET /sites` - List sites
- `GET /sites/active-view` - Get ActiveView sites

#### Short URLs
- `POST /short-url` - Create short URL
- `GET /:shortUrl` - Redirect to original URL

#### Notifications
- `POST /notify/sendEmail` - Send email

#### Feature Flags
- `GET /feature-flags` - List feature flags
- `PUT /feature-flags/:id` - Update feature flag

#### Health Check
- `GET /health` - Application health status

---

## Security Features

1. **Authentication Guards**: JWT-based route protection
2. **Password Encryption**: bcrypt hashing
3. **CORS Configuration**: Configurable origin restrictions
4. **Input Validation**: Class-validator for DTO validation
5. **Global Exception Filter**: Centralized error handling
6. **SQL Injection Prevention**: TypeORM parameterized queries
7. **Environment Variables**: Sensitive data protection

---

## Performance Optimization

1. **Caching Layer**: Redis-compatible caching module
2. **Database Indexing**: Optimized queries through TypeORM
3. **Connection Pooling**: PostgreSQL connection management
4. **New Relic Monitoring**: Application performance insights
5. **Lazy Loading**: On-demand module loading

---

## Scheduled Jobs (Cron)

The application includes automated scheduled tasks:
- Campaign metrics synchronization
- Report generation
- Data cleanup
- Email notifications
- Status updates

Managed by: `CronService` in `jobs/cron/`

---

## Testing

### Unit Tests
```bash
npm run test
```

### E2E Tests
```bash
npm run test:e2e
```

### Test Coverage
```bash
npm run test:cov
```

---

## Docker Support

### Database Container
```bash
docker-compose up -d db
```

### Full Application Stack
Uncomment the API service in `docker-compose.yaml` and run:
```bash
docker-compose up -d
```

---

## Monitoring & Logging

### New Relic Integration
Application performance monitoring is configured via `newrelic.js`

### Exception Filtering
Global exception filter (`AllExceptionsFilter`) catches and logs all errors

### Health Checks
Regular health checks ensure system stability and availability

---

## Future Enhancements

Potential areas for expansion:
- Additional advertising platform integrations
- Advanced analytics and ML-based predictions
- Mobile application support
- Multi-language support
- Advanced caching strategies
- GraphQL API support
- Microservices architecture migration

---

## Contributing

Please follow these guidelines:
1. Use TypeScript for all new code
2. Follow NestJS best practices
3. Write unit tests for new features
4. Update API documentation
5. Follow conventional commits

---

## License

UNLICENSED - Private project

---

## Support

For questions or issues, please contact the development team.

---

**Document Version**: 1.0  
**Last Updated**: December 18, 2025  
**Maintained by**: TwoD Development Team
