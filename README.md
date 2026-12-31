
# CyberShield

## Security Incident and IT Asset Management Platform

CyberShield is a distributed web application designed to manage IT infrastructure assets, track cybersecurity incidents and automatically generate security notifications.

The application is based on a microservices architecture using Spring Boot, Spring Cloud, React, Keycloak and RabbitMQ.

## 1. Main Features

### Asset Management
- Create, view, update and delete IT assets.
- Manage asset types, IP addresses, locations and operational statuses.
- Search and filter infrastructure assets.

### Incident Management
- Report cybersecurity incidents.
- Associate incidents with existing IT assets.
- Manage incident severity and resolution status.
- Validate asset existence through synchronous inter-service communication.
- Automatically publish incident creation events.

### Notification Management
- Automatically generate notifications through RabbitMQ.
- Store notifications in a dedicated database.
- Display read and unread notifications.
- Mark individual or multiple notifications as read.
- Delete notifications.
- Automatically refresh the notification center.

### Security
- User registration and authentication through Keycloak.
- OpenID Connect authentication.
- Authorization Code Flow with PKCE.
- JWT validation at the API Gateway.
- Protected business API endpoints.

### Dashboard
- Total infrastructure assets.
- Open and critical incidents.
- Unread security notifications.
- Infrastructure operational status.
- Incident severity distribution.
- Recent security incidents.

## 2. System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend :5173]
    F <-->|OpenID Connect| K[Keycloak :8180]
    F -->|REST + JWT| G[API Gateway :8080]
    K -.->|JWT validation metadata| G

    G --> A[Asset Service :8081]
    G --> I[Incident Service :8082]
    G --> N[Notification Service :8083]

    I -->|OpenFeign - Synchronous REST| A
    I -->|Publish incident.created| R[RabbitMQ CloudAMQP]
    R -->|Consume event| N

    A --> DA[(Assets Database)]
    I --> DI[(Incidents Database)]
    N --> DN[(Notifications Database)]

    G -.-> E[Eureka Discovery :8761]
    A -.-> E
    I -.-> E
    N -.-> E
    C[Config Server :8888] -.-> E

    G -.-> C
    A -.-> C
    I -.-> C
    N -.-> C

    C --> CR[Centralized Configuration Repository]
```

## 3. Microservices

| Service | Port | Responsibility |
|---|---:|---|
| discovery-service | 8761 | Service registration and discovery |
| config-service | 8888 | Centralized configuration |
| gateway-service | 8080 | Dynamic routing and JWT security |
| asset-service | 8081 | IT asset management |
| incident-service | 8082 | Security incident management |
| notification-service | 8083 | Asynchronous notification management |
| Keycloak | 8180 | Identity and authentication |
| React Frontend | 5173 | User interface |
| MariaDB | 3306 | Data persistence |

## 4. Technology Stack

### Backend

- Spring Boot 4.2.0
- Spring Cloud 2026.0.0
- Java 17 target compatibility
- JDK 21 development environment
- Spring Web MVC
- Spring Data JPA
- Spring Cloud Gateway
- Spring Cloud Netflix Eureka
- Spring Cloud Config
- Spring Cloud OpenFeign
- Spring Security
- OAuth2 Resource Server
- Spring AMQP
- Spring Boot Actuator
- Maven

### Frontend

- React
- TypeScript
- Vite
- Axios
- React Router
- Keycloak JS
- Lucide React

### Infrastructure

- MariaDB
- Flyway
- RabbitMQ / CloudAMQP
- Keycloak 26.8.4
- Git and GitHub

## 5. Project Structure

```text
CyberShield/
├── asset-service/
├── incident-service/
├── notification-service/
├── discovery-service/
├── config-service/
├── gateway-service/
├── config-repo/
├── keycloak/
│   └── cybershield-realm.json
├── frontend/
├── .gitignore
└── README.md
```

Each business microservice follows a layered architecture with controllers, services, repositories, entities and DTOs.

## 6. Domain Model

```mermaid
classDiagram
    class Asset {
        +Long id
        +String name
        +String type
        +String ipAddress
        +String status
        +String location
    }

    class Incident {
        +Long id
        +String title
        +String description
        +String severity
        +String status
        +Long assetId
        +LocalDateTime createdAt
    }

    class Notification {
        +Long id
        +String message
        +Long incidentId
        +boolean read
        +LocalDateTime createdAt
    }

    Asset "1" -- "0..*" Incident : associated with
    Incident "1" -- "0..*" Notification : generates
```

These relationships are logical cross-service associations.

Each business microservice owns its database. References between services are represented by identifiers rather than cross-database foreign keys.

## 7. Synchronous Communication

The Incident Service communicates with the Asset Service using Spring Cloud OpenFeign.

When an incident is created or updated:

1. The Incident Service receives the request.
2. The AssetClient calls the Asset Service.
3. The Asset Service verifies the asset identifier.
4. If the asset exists, incident processing continues.
5. Otherwise, the request is rejected.

Eureka provides service discovery without requiring a hardcoded Asset Service URL.

## 8. Asynchronous Communication

RabbitMQ enables asynchronous communication between the Incident Service and the Notification Service.

### RabbitMQ Configuration

| Component | Value |
|---|---|
| Exchange | cybershield.exchange |
| Exchange type | Direct |
| Queue | cybershield.notifications.queue |
| Routing key | incident.created |

### Event Processing

1. A user reports a security incident.
2. The Incident Service validates the associated asset.
3. The incident is saved in its database.
4. An incident creation event is published to RabbitMQ.
5. The Notification Service consumes the event.
6. A notification is generated and stored.
7. The React frontend retrieves the notification during its automatic refresh.

The producer and consumer are implemented in separate microservices.

## 9. Authentication and Security

Keycloak manages user identities and authentication.

The React application uses OpenID Connect with Authorization Code Flow and PKCE.

After authentication, the frontend sends the JWT access token in the Authorization header:

```http
Authorization: Bearer ACCESS_TOKEN
```

The API Gateway validates the token before forwarding requests to protected business endpoints.

Unauthenticated requests to protected endpoints return HTTP 401 Unauthorized.

### Keycloak Configuration

- Realm: cybershield
- Client ID: cybershield-frontend
- Client type: Public
- Standard Flow: Enabled
- PKCE: S256
- User registration: Enabled
- Frontend origin: http://localhost:5173

The exported realm configuration is available in:

```text
keycloak/cybershield-realm.json
```

## 10. Database Management

CyberShield uses the Database per Service pattern.

| Microservice | Database |
|---|---|
| Asset Service | cybershield_assets |
| Incident Service | cybershield_incidents |
| Notification Service | cybershield_notifications |

Flyway manages database schema migrations independently for each business microservice.

Hibernate validates the database schema instead of automatically modifying it.

## 11. Installation Guide

### Prerequisites

Install the following software:

- JDK 21
- Node.js and npm
- Git
- MariaDB or XAMPP with MariaDB
- Keycloak 26.8.4
- A RabbitMQ instance, such as CloudAMQP

The Maven Wrapper included in each microservice can be used without installing Maven globally.

### Step 1 - Clone the Repository

```bash
git clone https://github.com/yasmine181202/CyberShield.git
cd CyberShield
```

### Step 2 - Create the Databases

Start MariaDB and execute:

```sql
CREATE DATABASE IF NOT EXISTS cybershield_assets
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS cybershield_incidents
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS cybershield_notifications
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Flyway creates the required tables when the business microservices start.

The default local development configuration uses the MariaDB root account with an empty password.

For a different database configuration, define the following environment variables in the business service terminals:

```powershell
$env:DB_USERNAME = "your_database_username"
$env:DB_PASSWORD = "your_database_password"
```

### Step 3 - Configure Keycloak

Start Keycloak from its installation directory:

```powershell
.\bin\kc.bat start-dev --http-port=8180
```

Open the administration console:

http://localhost:8180/admin/

Create an administrator account if required.

Import the realm configuration from:

```text
keycloak/cybershield-realm.json
```

Verify that the cybershield realm and cybershield-frontend client are available.

Create a new application user through the registration page.

### Step 4 - Configure RabbitMQ

Create or use an existing RabbitMQ instance.

The project uses an AMQPS connection on port 5671.

Configure the following environment variables in both the Incident Service and Notification Service terminals:

```powershell
$env:RABBITMQ_HOST = "your_rabbitmq_host"
$env:RABBITMQ_USERNAME = "your_rabbitmq_username"
$env:RABBITMQ_PASSWORD = "your_rabbitmq_password"
$env:RABBITMQ_VHOST = "your_rabbitmq_virtual_host"
```

Real credentials must not be committed to GitHub.

### Step 5 - Start the Microservices

Open a separate terminal for each microservice.

Start the services in the following order, waiting for each service to initialize.

#### Discovery Service

```powershell
cd discovery-service
.\mvnw.cmd spring-boot:run
```

Eureka dashboard:

http://localhost:8761

#### Config Service

```powershell
cd config-service
.\mvnw.cmd spring-boot:run
```

#### API Gateway

```powershell
cd gateway-service
.\mvnw.cmd spring-boot:run
```

#### Asset Service

```powershell
cd asset-service
.\mvnw.cmd spring-boot:run
```

#### Notification Service

Configure the RabbitMQ environment variables first.

```powershell
cd notification-service
.\mvnw.cmd spring-boot:run
```

#### Incident Service

Configure the RabbitMQ environment variables first.

```powershell
cd incident-service
.\mvnw.cmd spring-boot:run
```

All commands assume that the terminal starts from the CyberShield repository root.

### Step 6 - Start the Frontend

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open the application:

http://localhost:5173

Register a new user or sign in with an existing account.

## 12. REST API Documentation

All business endpoints are accessed through the API Gateway:

```text
http://localhost:8080
```

A valid JWT access token is required.

### Asset Service

| Method | Endpoint | Description |
|---|---|---|
| GET | /asset-service/api/assets | Retrieve all assets |
| GET | /asset-service/api/assets/{id} | Retrieve an asset |
| POST | /asset-service/api/assets | Create an asset |
| PUT | /asset-service/api/assets/{id} | Update an asset |
| DELETE | /asset-service/api/assets/{id} | Delete an asset |

### Incident Service

| Method | Endpoint | Description |
|---|---|---|
| GET | /incident-service/api/incidents | Retrieve all incidents |
| GET | /incident-service/api/incidents/{id} | Retrieve an incident |
| POST | /incident-service/api/incidents | Report an incident |
| PUT | /incident-service/api/incidents/{id} | Update an incident |
| DELETE | /incident-service/api/incidents/{id} | Delete an incident |

### Notification Service

| Method | Endpoint | Description |
|---|---|---|
| GET | /notification-service/api/notifications | Retrieve notifications |
| GET | /notification-service/api/notifications/{id} | Retrieve a notification |
| GET | /notification-service/api/notifications/unread | Retrieve unread notifications |
| GET | /notification-service/api/notifications/unread/count | Count unread notifications |
| PATCH | /notification-service/api/notifications/{id}/read | Mark a notification as read |
| DELETE | /notification-service/api/notifications/{id} | Delete a notification |

## 13. Health Monitoring

Spring Boot Actuator provides health monitoring for the six microservices.

| Service | Health endpoint |
|---|---|
| Discovery | http://localhost:8761/actuator/health |
| Config | http://localhost:8888/actuator/health |
| Gateway | http://localhost:8080/actuator/health |
| Asset | http://localhost:8081/actuator/health |
| Incident | http://localhost:8082/actuator/health |
| Notification | http://localhost:8083/actuator/health |

A healthy service returns:

```json
{
  "status": "UP"
}
```

## 14. Demonstration Scenario

1. Start all infrastructure components and microservices.
2. Open the React application.
3. Register a new user and authenticate.
4. Create an IT asset.
5. Report a critical security incident associated with that asset.
6. Verify synchronous asset validation.
7. Observe automatic notification generation through RabbitMQ.
8. Open the notification center.
9. Mark the notification as read.
10. Verify that the dashboard indicators are updated.
11. Sign out.
12. Verify that unauthenticated API requests are rejected.

## 15. Current Limitations and Future Improvements

CyberShield is an academic microservices application designed for local development and demonstration.

Potential improvements include:

- Role-based access control.
- Network isolation of internal microservices.
- JWT validation within individual business services.
- Transactional Outbox for reliable event publication.
- Idempotent event consumption.
- Backend enforcement of cross-service deletion constraints.
- WebSocket or Server-Sent Events instead of notification polling.
- Automated integration tests.
- Containerized deployment.
- Production-grade database and secret management.
- Centralized logging and distributed tracing.

## 16. Author

**Yasmine Laabidi**

5th Year Software Engineering

EPI Digital School - Sousse, Tunisia

Academic Year 2026-2027

Individual Microservices Project

## 17. Repository

https://github.com/yasmine181202/CyberShield
